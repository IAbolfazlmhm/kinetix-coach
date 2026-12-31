import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function resolveBuildMetadata() {
  let version = '1.0.0';
  try {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
    if (pkg.version) version = String(pkg.version);
  } catch {
    // Fallback version
  }
  const envSha = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || '';
  let commitSha = envSha ? envSha.slice(0, 7) : '';
  if (!commitSha) {
    try {
      commitSha = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
    } catch {
      commitSha = 'dev';
    }
  }
  let notes = process.env.VERCEL_GIT_COMMIT_MESSAGE || process.env.APP_RELEASE_NOTES || '';
  if (!notes) {
    try {
      notes = execSync('git log -1 --pretty=%s', { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
    } catch {
      notes = '';
    }
  }
  return {
    version,
    commitSha,
    builtAt: new Date().toISOString(),
    releasePageUrl: 'https://github.com/IAbolfazlmhm/kinetix-coach/releases/tag/latest',
    apkUrl:
      process.env.VITE_APK_DOWNLOAD_URL ||
      'https://github.com/IAbolfazlmhm/kinetix-coach/releases/latest/download/kinetix-coach.apk',
    notes: notes.split('\n')[0].slice(0, 140),
  };
}

const VIRTUAL_MAIN_ID = '\0kinetix-virtual-main.js';

function findFileRecursive(dir: string, targetNamesLower: string[], maxDepth: number): string | null {
  if (maxDepth < 0 || !fs.existsSync(dir)) return null;
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return null;
  }
  for (const entry of entries) {
    if (entry.isFile() && targetNamesLower.includes(entry.name.toLowerCase())) {
      return path.join(dir, entry.name);
    }
  }
  for (const entry of entries) {
    if (
      entry.isDirectory() &&
      entry.name !== 'node_modules' &&
      entry.name !== '.git' &&
      entry.name !== 'dist' &&
      entry.name !== '.vercel'
    ) {
      const found = findFileRecursive(path.join(dir, entry.name), targetNamesLower, maxDepth - 1);
      if (found) return found;
    }
  }
  return null;
}

function listTree(dir: string, maxDepth: number): string[] {
  if (maxDepth < 0 || !fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', '.vercel', 'dist'].includes(entry.name)) continue;
    if (entry.isDirectory()) {
      results.push(`${entry.name}/`);
      for (const child of listTree(path.join(dir, entry.name), maxDepth - 1)) {
        results.push(`${entry.name}/${child}`);
      }
    } else {
      results.push(entry.name);
    }
  }
  return results;
}

export default defineConfig(() => {
  const projectRoot = process.cwd();
  const buildMeta = resolveBuildMetadata();

  return {
    base: '/',
    define: {
      __APP_VERSION__: JSON.stringify(buildMeta.version),
      __APP_BUILD_SHA__: JSON.stringify(buildMeta.commitSha),
      __APP_BUILD_TIME__: JSON.stringify(buildMeta.builtAt),
    },
    plugins: [
      {
        name: 'emit-version-json',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(projectRoot, 'dist');
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(
              path.join(distDir, 'version.json'),
              JSON.stringify(buildMeta, null, 2),
              'utf8'
            );
          }
        },
      },
      {
        name: 'resolve-main-entry',
        enforce: 'pre',
        resolveId(source) {
          if (
            source === '/src/main.tsx' ||
            source === './src/main.tsx' ||
            source === 'src/main.tsx'
          ) {
            const direct = path.resolve(projectRoot, 'src/main.tsx');
            if (fs.existsSync(direct)) {
              return direct;
            }

            const mainFile = findFileRecursive(
              projectRoot,
              ['main.tsx', 'main.ts', 'main.jsx', 'main.js', 'index.tsx'],
              3
            );
            if (mainFile) {
              return mainFile;
            }

            // If main.tsx is absent from the repo but App.tsx exists, boot via virtual entry
            const appFile = findFileRecursive(projectRoot, ['app.tsx', 'app.jsx'], 3);
            if (appFile) {
              return VIRTUAL_MAIN_ID;
            }

            const tree = listTree(projectRoot, 2).join(', ');
            throw new Error(
              `[resolve-main-entry] Could not find main.tsx or App.tsx in "${projectRoot}". Project files: [${tree}]`
            );
          }
          return null;
        },
        load(id) {
          if (id !== VIRTUAL_MAIN_ID) return null;
          const appFile = findFileRecursive(projectRoot, ['app.tsx', 'app.jsx'], 3);
          const cssFile = findFileRecursive(projectRoot, ['index.css'], 3);
          const appImport = appFile ? appFile.split(path.sep).join('/') : './src/App.tsx';
          const cssLine = cssFile
            ? `import ${JSON.stringify(cssFile.split(path.sep).join('/'))};\n`
            : '';
          return (
            `import React from 'react';\n` +
            `import { createRoot } from 'react-dom/client';\n` +
            `import App from ${JSON.stringify(appImport)};\n` +
            cssLine +
            `createRoot(document.getElementById('root')).render(React.createElement(App));\n`
          );
        },
      },
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon.svg',
          'favicon-32x32.png',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'Kinetix Coach — Custom Gym Planner & 3D Studio',
          short_name: 'Kinetix',
          description:
            'Offline-ready universal gym planner with 81 interactive 3D exercise biomechanics demos, Guided 3D Warm-Up Studio, live muscle-balance heatmaps, and motivation tracking.',
          theme_color: '#08090C',
          background_color: '#08090C',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2,webmanifest}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: '/index.html',
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 12,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 24,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(projectRoot, 'dist');
          const srcAssets = path.resolve(projectRoot, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': projectRoot,
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
