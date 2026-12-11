import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const buildTarget = process.env.BUILD_TARGET; // 'child' | 'parent' | undefined (full multi-page PWA)
const isSingle = buildTarget === 'child' || buildTarget === 'parent';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    ...(isSingle ? [viteSingleFile()] : []),
  ],
  base: './',
  build: {
    outDir:
      buildTarget === 'child'
        ? 'dist-child'
        : buildTarget === 'parent'
        ? 'dist-parent'
        : 'dist',
    emptyOutDir: true,
    cssCodeSplit: !isSingle,
    assetsInlineLimit: isSingle ? 100_000_000 : 4096,
    rollupOptions: {
      input:
        buildTarget === 'child'
          ? { child: resolve(__dirname, 'child.html') }
          : buildTarget === 'parent'
          ? { parent: resolve(__dirname, 'parent.html') }
          : {
              main: resolve(__dirname, 'index.html'),
              child: resolve(__dirname, 'child.html'),
              parent: resolve(__dirname, 'parent.html'),
            },
    },
  },
});
