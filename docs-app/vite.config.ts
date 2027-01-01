import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { getThemeInitScript } from 'silica-ui';
import { themeOptions } from './src/themeOptions';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'silica-theme-init',
      transformIndexHtml(html) {
        return html.replace('<!--theme-init-->', () => '<script>' + getThemeInitScript(themeOptions) + '</script>');
      },
    },
  ],
  resolve: {
    dedupe: ['react', 'react-dom', 'gsap'],
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});
