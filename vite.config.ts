import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const configDir = path.dirname(fileURLToPath(import.meta.url));

function findMainEntry(cwd: string): string | null {
  const directCandidates = [
    path.resolve(cwd, 'src/main.tsx'),
    path.resolve(configDir, 'src/main.tsx'),
    path.resolve(cwd, 'main.tsx'),
    path.resolve(configDir, 'main.tsx'),
  ];
  for (const candidate of directCandidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  // Case-insensitive fallback (handles Linux/Vercel case mismatches like Src/Main.tsx)
  for (const baseDir of [cwd, configDir]) {
    if (!fs.existsSync(baseDir)) continue;
    for (const entry of fs.readdirSync(baseDir)) {
      const full = path.join(baseDir, entry);
      if (entry.toLowerCase() === 'main.tsx' && fs.statSync(full).isFile()) {
        return full;
      }
      if (entry.toLowerCase() === 'src' && fs.statSync(full).isDirectory()) {
        for (const inner of fs.readdirSync(full)) {
          const innerFull = path.join(full, inner);
          if (inner.toLowerCase() === 'main.tsx' && fs.statSync(innerFull).isFile()) {
            return innerFull;
          }
        }
      }
    }
  }

  return null;
}

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      {
        name: 'resolve-main-entry',
        enforce: 'pre',
        resolveId(source) {
          if (
            source === '/src/main.tsx' ||
            source === './src/main.tsx' ||
            source === 'src/main.tsx'
          ) {
            const cwd = process.cwd();
            const found = findMainEntry(cwd);
            if (found) {
              return found;
            }
            const rootEntries = fs.existsSync(cwd) ? fs.readdirSync(cwd).join(', ') : '(empty)';
            throw new Error(
              `[resolve-main-entry] Could not find src/main.tsx in "${cwd}". Root contents: [${rootEntries}]`
            );
          }
          return null;
        },
      },
      react(),
      tailwindcss(),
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
          const distDir = path.resolve(configDir, 'dist');
          const srcAssets = path.resolve(configDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': configDir,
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
