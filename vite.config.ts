import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function precacheSwAssets(): Plugin {
  return {
    name: 'precache-sw-assets',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      const assetsDir = path.join(distDir, 'assets');
      if (!fs.existsSync(swPath) || !fs.existsSync(assetsDir)) return;

      const assetUrls = fs
        .readdirSync(assetsDir)
        .filter((file) => /\.(js|css)$/.test(file))
        .sort()
        .map((file) => `/assets/${file}`);

      const cnRegionsPath = path.join(distDir, 'data', 'cn-regions.json');
      if (fs.existsSync(cnRegionsPath)) {
        assetUrls.push('/data/cn-regions.json');
      }

      if (assetUrls.length === 0) return;

      const original = fs.readFileSync(swPath, 'utf8');
      const hasher = crypto.createHash('sha256').update(assetUrls.join(',')).update(original);
      for (const extra of ['icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'manifest.webmanifest']) {
        const extraPath = path.join(distDir, extra);
        if (fs.existsSync(extraPath)) hasher.update(fs.readFileSync(extraPath));
      }
      const hash = hasher.digest('hex').slice(0, 8);
      const injected = original
        .replace("const SHELL_CACHE = 'cat-weather-shell-v1';", `const SHELL_CACHE = 'cat-weather-shell-${hash}';`)
        .replace(
          '/* __VITE_PRECACHE_ASSETS__ */',
          assetUrls.map((url) => `'${url}',`).join('\n  '),
        );

      fs.writeFileSync(swPath, injected, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), precacheSwAssets()],
  server: {
    host: true,
    port: 5173,
  },
});