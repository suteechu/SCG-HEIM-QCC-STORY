import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Allows the repo root `index.html` + `assets/` to work directly when served
 * statically by GitHub Pages (`main` branch / root), while keeping full
 * `/src/main.tsx` HMR in `vite dev` and fresh source compilation in `vite build`.
 */
function githubPagesRootSyncPlugin(): Plugin {
  return {
    name: 'github-pages-root-sync',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        // Strip pre-built root asset tags and restore `/src/main.tsx` entry for Vite dev & build
        const cleaned = html
          .replace(/<script[^>]*src="\.\/assets\/[^"]+"[^>]*><\/script>\s*/g, '')
          .replace(/<link[^>]*href="\.\/assets\/[^"]+"[^>]*>\s*/g, '');

        if (!cleaned.includes('/src/main.tsx')) {
          return cleaned.replace(
            '</body>',
            '    <script type="module" src="/src/main.tsx"></script>\n  </body>'
          );
        }
        return cleaned;
      },
    },
    closeBundle() {
      const rootDir = process.cwd();
      const distDir = path.resolve(rootDir, 'dist');
      const distIndex = path.join(distDir, 'index.html');
      const distAssets = path.join(distDir, 'assets');
      const rootAssets = path.join(rootDir, 'assets');

      if (!fs.existsSync(distIndex)) return;

      fs.copyFileSync(distIndex, path.join(rootDir, 'index.html'));

      if (fs.existsSync(distAssets)) {
        fs.mkdirSync(rootAssets, { recursive: true });
        for (const existing of fs.readdirSync(rootAssets)) {
          fs.unlinkSync(path.join(rootAssets, existing));
        }
        for (const file of fs.readdirSync(distAssets)) {
          fs.copyFileSync(path.join(distAssets, file), path.join(rootAssets, file));
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [githubPagesRootSyncPlugin(), react()],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/qcc-v9.js',
        chunkFileNames: 'assets/qcc-v9-[name].js',
        assetFileNames: 'assets/qcc-v9.[ext]',
      },
    },
  },
});
