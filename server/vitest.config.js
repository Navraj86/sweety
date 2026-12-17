import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globalSetup: './tests/globalSetup.js',
    // The test files share one database, so run them one after another.
    fileParallelism: false,
  },
});
