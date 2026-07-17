import { defineConfig } from 'vite';

export default defineConfig({
  base: '/calculator-app/',
  test: {
    environment: 'node',
    include: ['**/*.spec.{js,ts}'],
  },
  build: {
    outDir: 'dist',
  },
});
