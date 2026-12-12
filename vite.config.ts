import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import { shellAssets } from './scripts/shellAssets';
import react from '@vitejs/plugin-react';

function precacheSwAssets(): Plugin {
  return {
    name: 'precache-sw-assets',
    apply: 'build',
    writeBundle(options, bundle) {
      const distDir = path.resolve(options.dir ?? 'dist');
      const swPath = path.join(distDir, 'sw.js');
      const assetUrls = [...shellAssets(bundle), '/data/cn-regions.json'];
      const optional3dUrls = Object.keys(bundle)
        .filter((file) => /^assets\/(three|pet3d)-[\w-]+\.(js|css)$/.test(file))
        .sort()
        .map((file) => `/${file}`);
      const original = fs.readFileSync(swPath, 'utf8');
      const hasher = crypto
        .createHash('sha256')
        .update(assetUrls.join(','))
        .update(optional3dUrls.join(','))
        .update(original);
      for (const extra of ['index.html', 'data/cn-regions.json', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'manifest.webmanifest']) {
        const extraPath = path.join(distDir, extra);
        hasher.update(fs.readFileSync(extraPath));
      }
      const hash = hasher.digest('hex').slice(0, 8);
      const injected = original
        .replace("const SHELL_CACHE = 'cat-weather-shell-v1';", `const SHELL_CACHE = 'cat-weather-shell-${hash}';`)
        .replace(
          '/* __VITE_PRECACHE_ASSETS__ */',
          assetUrls.map((url) => `'${url}',`).join('\n  '),
        )
        .replace(
          '/* __VITE_OPTIONAL_3D_ASSETS__ */',
          optional3dUrls.map((url) => `'${url}',`).join('\n  '),
        );

      fs.writeFileSync(swPath, injected, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), precacheSwAssets()],
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core';
          if (id.includes('/node_modules/three/')) return 'three';
          if (id.includes('/src/components/pet3d/')) return 'pet3d';
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
});