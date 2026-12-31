import { Capacitor, registerPlugin } from '@capacitor/core';
import type { PluginListenerHandle } from '@capacitor/core';

export interface RemoteVersionInfo {
  version: string;
  commitSha: string;
  builtAt: string;
  releasePageUrl: string;
  apkUrl: string;
  notes?: string;
}

export interface LocalBuildInfo {
  version: string;
  commitSha: string;
  builtAt: string;
  isNativeAndroid: boolean;
}

export interface DownloadProgressPayload {
  percent: number;
  receivedBytes: number;
  totalBytes: number;
}

interface AppUpdaterNativePlugin {
  downloadAndInstall(options: { url: string; fileName?: string }): Promise<{ status: string }>;
  openExternalUrl(options: { url: string }): Promise<void>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (data: DownloadProgressPayload) => void
  ): Promise<PluginListenerHandle>;
}

const AppUpdaterNative = registerPlugin<AppUpdaterNativePlugin>('AppUpdater');

export const VERSION_MANIFEST_URL = 'https://gym-planner-seven-lemon.vercel.app/version.json';
export const DEFAULT_RELEASE_PAGE_URL =
  'https://github.com/IAbolfazlmhm/kinetix-coach/releases/tag/latest';

export function getLocalBuildInfo(): LocalBuildInfo {
  const version = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '1.0.0';
  const commitSha = typeof __APP_BUILD_SHA__ === 'string' ? __APP_BUILD_SHA__ : 'dev';
  const builtAt = typeof __APP_BUILD_TIME__ === 'string' ? __APP_BUILD_TIME__ : '';
  const isNativeAndroid = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  return { version, commitSha, builtAt, isNativeAndroid };
}

/**
 * Pure helper to decide whether a remote manifest describes a newer build than the running app.
 */
export function isRemoteVersionNewer(local: LocalBuildInfo, remote: RemoteVersionInfo): boolean {
  if (!remote || !remote.commitSha || remote.commitSha === 'dev') return false;
  if (local.commitSha === 'dev') return false;
  if (remote.commitSha === local.commitSha) return false;

  const localTs = Date.parse(local.builtAt);
  const remoteTs = Date.parse(remote.builtAt);
  if (Number.isFinite(localTs) && Number.isFinite(remoteTs)) {
    return remoteTs > localTs;
  }
  return remote.version !== local.version || remote.commitSha !== local.commitSha;
}

export interface UpdateCheckResult {
  status: 'up_to_date' | 'update_available' | 'offline';
  local: LocalBuildInfo;
  remote?: RemoteVersionInfo;
}

export async function checkForAppUpdate(timeoutMs = 7000): Promise<UpdateCheckResult> {
  const local = getLocalBuildInfo();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${VERSION_MANIFEST_URL}?t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) return { status: 'offline', local };
    const remote = (await res.json()) as RemoteVersionInfo;
    if (isRemoteVersionNewer(local, remote)) {
      return { status: 'update_available', local, remote };
    }
    return { status: 'up_to_date', local, remote };
  } catch {
    return { status: 'offline', local };
  } finally {
    window.clearTimeout(timer);
  }
}

export type NativeInstallOutcome =
  | 'installer_launched'
  | 'permission_requested'
  | 'fallback_browser'
  | 'error';

export async function downloadAndInstallApk(
  remote: RemoteVersionInfo,
  onProgress: (payload: DownloadProgressPayload) => void
): Promise<NativeInstallOutcome> {
  const local = getLocalBuildInfo();
  if (!local.isNativeAndroid) {
    window.open(remote.releasePageUrl || DEFAULT_RELEASE_PAGE_URL, '_blank', 'noopener,noreferrer');
    return 'fallback_browser';
  }

  let handle: PluginListenerHandle | null = null;
  try {
    handle = await AppUpdaterNative.addListener('downloadProgress', onProgress);
    const result = await AppUpdaterNative.downloadAndInstall({
      url: remote.apkUrl,
      fileName: 'kinetix-coach-update.apk',
    });
    if (result?.status === 'permission_requested') {
      return 'permission_requested';
    }
    return 'installer_launched';
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (
      msg.includes('PRIVATE_OR_UNREACHABLE') ||
      msg.includes('401') ||
      msg.includes('403') ||
      msg.includes('404')
    ) {
      return 'fallback_browser';
    }
    return 'error';
  } finally {
    if (handle) {
      await handle.remove().catch(() => {});
    }
  }
}

export async function openReleasePage(url: string): Promise<void> {
  const safeUrl = url || DEFAULT_RELEASE_PAGE_URL;
  const local = getLocalBuildInfo();
  if (local.isNativeAndroid) {
    try {
      await AppUpdaterNative.openExternalUrl({ url: safeUrl });
      return;
    } catch {
      // Fallback below
    }
  }
  window.open(safeUrl, '_blank', 'noopener,noreferrer');
}
