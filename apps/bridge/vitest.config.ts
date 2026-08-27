import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['./apps/bridge/tests/setup.ts'],
  },
});
