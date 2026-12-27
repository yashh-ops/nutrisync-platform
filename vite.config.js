import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Pictures you add by hand live in public/images/<folder>/<slug>.jpg (see public/images/README.md).
// This plugin lists them in /images/manifest.json so the app only asks for files that exist:
//   - while developing, the list is rebuilt on every request, so a new file shows up after a page refresh;
//   - in a production build, the list is written into the build output.
const IMAGES_DIR = fileURLToPath(new URL('./public/images/', import.meta.url));
const IMAGE_FILE = /\.(jpe?g|png|webp|avif)$/i;

function scanLocalImages() {
  const manifest = {};
  if (!existsSync(IMAGES_DIR)) return manifest;
  for (const folder of readdirSync(IMAGES_DIR, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    for (const file of readdirSync(path.join(IMAGES_DIR, folder.name))) {
      if (!IMAGE_FILE.test(file)) continue;
      const slug = file.replace(IMAGE_FILE, '').toLowerCase();
      manifest[`${folder.name}/${slug}`] = encodeURI(`/images/${folder.name}/${file}`);
    }
  }
  return manifest;
}

function localImagesManifest() {
  return {
    name: 'nutrisync-local-images-manifest',
    configureServer(server) {
      server.middlewares.use('/images/manifest.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(scanLocalImages()));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'images/manifest.json', source: JSON.stringify(scanLocalImages()) });
    },
  };
}

export default defineConfig({
  plugins: [react(), localImagesManifest()],
  server: { port: 5173, strictPort: true },
});
