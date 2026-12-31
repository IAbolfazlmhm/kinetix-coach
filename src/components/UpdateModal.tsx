import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Download, ExternalLink, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { Language } from '../types/workout';
import {
  DownloadProgressPayload,
  LocalBuildInfo,
  RemoteVersionInfo,
  downloadAndInstallApk,
  openReleasePage,
} from '../utils/appUpdater';
import { SafetyShieldIcon } from './icons/KinetixIcons';

interface UpdateModalProps {
  lang: Language;
  local: LocalBuildInfo;
  remote: RemoteVersionInfo;
  onClose: () => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({ lang, local, remote, onClose }) => {
  const [phase, setPhase] = useState<
    'idle' | 'downloading' | 'installer_launched' | 'permission_requested' | 'fallback_browser' | 'error'
  >('idle');
  const [progress, setProgress] = useState<DownloadProgressPayload>({
    percent: 0,
    receivedBytes: 0,
    totalBytes: 0,
  });

  const handleInstall = async () => {
    setPhase('downloading');
    setProgress({ percent: 0, receivedBytes: 0, totalBytes: 0 });
    const outcome = await downloadAndInstallApk(remote, setProgress);
    setPhase(outcome);
  };

  const handleOpenRelease = () => {
    void openReleasePage(remote.releasePageUrl);
  };

  const formatMb = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 sm:items-center sm:p-4 sm:backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="kx-modal-panel w-full max-w-md space-y-4 rounded-[28px] p-5 sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C8F135]/16 text-[#C8F135] border border-[#C8F135]/30">
              <RefreshCw className={`h-5 w-5 ${phase === 'downloading' ? 'animate-spin' : ''}`} />
            </span>
            <div>
              <p className="kx-eyebrow text-[#C8F135]">
                {lang === 'fa' ? 'به‌روزرسانی جدید آماده است' : 'New Update Available'}
              </p>
              <h2 className="text-base font-extrabold text-white">
                {lang === 'fa' ? 'نسخه جدید مربی کینتیکس' : 'Kinetix Coach Update'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'fa' ? 'بستن' : 'Close'}
            className="kx-btn-tonal flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#A1A9B8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Version Comparison Pill */}
        <div className="kx-well grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3.5 py-2.5 text-center" dir="ltr">
          <div>
            <div className="text-[10px] text-[#697182]">{lang === 'fa' ? 'فعلی' : 'Current'}</div>
            <div className="font-num text-xs font-bold text-[#A1A9B8]">{local.commitSha}</div>
          </div>
          <span className="text-xs font-bold text-[#C8F135]">→</span>
          <div>
            <div className="text-[10px] text-[#C8F135]">{lang === 'fa' ? 'جدید' : 'Latest'}</div>
            <div className="font-num text-xs font-extrabold text-white">{remote.commitSha}</div>
          </div>
        </div>

        {/* Release Notes */}
        {remote.notes && (
          <div className="kx-well p-3.5 text-xs leading-relaxed text-[#A1A9B8]">
            <div className="mb-1 text-[10px] font-bold text-white">
              {lang === 'fa' ? 'تغییرات اخیر:' : "What's new:"}
            </div>
            <p className="break-words text-start">
              <span className="ltr-inline">{remote.notes}</span>
            </p>
          </div>
        )}

        {/* Live Download Progress */}
        {phase === 'downloading' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">
                {lang === 'fa' ? 'در حال دانلود مستقیم APK...' : 'Downloading APK...'}
              </span>
              <span className="font-num font-bold text-[#C8F135]">
                {progress.percent > 0 ? `${progress.percent}%` : '...'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10" dir="ltr">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2DD4BF] to-[#C8F135] transition-all duration-150"
                style={{ width: `${Math.max(4, progress.percent)}%` }}
              />
            </div>
            {progress.totalBytes > 0 && (
              <div className="font-num text-end text-[10px] text-[#697182]">
                {formatMb(progress.receivedBytes)} / {formatMb(progress.totalBytes)}
              </div>
            )}
          </div>
        )}

        {phase === 'installer_launched' && (
          <div className="kx-badge-teal flex items-start gap-2 rounded-2xl p-3 text-xs leading-relaxed">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {lang === 'fa'
                ? 'پنجره نصب اندروید باز شد. برای تکمیل، روی Install بزنید.'
                : 'Android installer launched. Tap Install to finish updating.'}
            </span>
          </div>
        )}

        {phase === 'permission_requested' && (
          <div className="kx-badge-amber flex items-start gap-2 rounded-2xl p-3 text-xs leading-relaxed">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {lang === 'fa'
                ? 'لطفاً مجوز نصب از این برنامه را فعال کنید، سپس دوباره روی دانلود و نصب بزنید.'
                : 'Allow "Install unknown apps" for Kinetix Coach in Settings, then tap Install again.'}
            </span>
          </div>
        )}

        {phase === 'fallback_browser' && (
          <div className="kx-well flex items-start gap-2 rounded-2xl p-3 text-xs leading-relaxed text-[#A1A9B8]">
            <SafetyShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" />
            <span>
              {lang === 'fa'
                ? 'چون مخزن گیت‌هاب خصوصی است، دانلود مستقیم بدون ورود مسدود است. روی «باز کردن صفحه دانلود» بزنید تا فایل APK را مستقیم از گیت‌هاب بگیرید.'
                : 'Your GitHub repo is private, so in-app direct download needs sign-in. Tap "Open Release" to download kinetix-coach.apk straight from GitHub.'}
            </span>
          </div>
        )}

        {phase === 'error' && (
          <div className="kx-badge-danger flex items-start gap-2 rounded-2xl p-3 text-xs leading-relaxed">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {lang === 'fa'
                ? 'دانلود مستقیم انجام نشد. می‌توانید از صفحه دانلود گیت‌هاب نسخه جدید را بگیرید.'
                : 'Direct download failed. You can download the APK from the GitHub release page instead.'}
            </span>
          </div>
        )}

        {/* Balanced Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="kx-btn-tonal min-h-[46px] w-full rounded-2xl px-4 text-xs font-bold"
          >
            {lang === 'fa' ? 'بعداً' : 'Later'}
          </button>

          {phase === 'fallback_browser' || phase === 'error' || !local.isNativeAndroid ? (
            <button
              type="button"
              onClick={handleOpenRelease}
              className="kx-btn-volt inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl px-4 text-xs"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>{lang === 'fa' ? 'باز کردن دانلود' : 'Open Release'}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={phase === 'downloading'}
              onClick={handleInstall}
              className="kx-btn-volt inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl px-4 text-xs disabled:opacity-60"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>
                {phase === 'downloading'
                  ? lang === 'fa'
                    ? 'در حال دانلود...'
                    : 'Downloading...'
                  : lang === 'fa'
                    ? 'دانلود و نصب'
                    : 'Download & Install'}
              </span>
            </button>
          )}
        </div>

        <p className="text-center text-[10px] leading-relaxed text-[#697182]">
          {lang === 'fa'
            ? 'نکته: پیش از نصب نسخه جدید، در پروفایل یک فایل پشتیبان JSON ذخیره کنید.'
            : 'Tip: Export a JSON backup in Profile → Data & Guide before updating debug builds.'}
        </p>
      </motion.div>
    </div>
  );
};
