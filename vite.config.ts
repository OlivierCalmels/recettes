import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Écrit dans sw.js la liste des fichiers construits, pour que tout soit disponible hors ligne. */
function listeHorsLigne(): Plugin {
  return {
    name: 'liste-hors-ligne',
    apply: 'build',
    closeBundle() {
      const fichiers = readdirSync('dist', { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => relative('dist', `${f.parentPath}/${f.name}`).split(sep).join('/'))
        .filter((f) => !f.startsWith('.') && f !== 'sw.js' && f !== 'apercu.jpg')
        .map((f) => (f === 'index.html' ? './' : f))
        .sort();
      const sw = readFileSync('dist/sw.js', 'utf8');
      const neuf = sw.replace(/FICHIERS = \[[^\]]*\]/, () => `FICHIERS = [\n${fichiers.map((f) => `  '${f}'`).join(',\n')}\n]`);
      if (neuf === sw) throw new Error('FICHIERS introuvable dans sw.js');
      writeFileSync('dist/sw.js', neuf);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), listeHorsLigne()],
  build: {
    // Noms fixes : sw.js gère lui-même la fraîcheur des fichiers, et la copie hors ligne garde les mêmes adresses.
    rollupOptions: {
      output: { entryFileNames: 'assets/app.js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/style[extname]' },
    },
  },
});
