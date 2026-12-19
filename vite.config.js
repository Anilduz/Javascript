import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const page = (name) => resolve(import.meta.dirname, `pages/${name}.html`);

export default defineConfig({
  // Relative base so the build works on GitHub Pages under /Javascript/ and locally.
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        textTools: page('text-tools'),
        people: page('people-stats'),
        colorGrid: page('color-grid'),
        todo: page('todo'),
        repos: page('repo-explorer'),
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    coverage: { include: ['src/lib/**'] },
  },
});
