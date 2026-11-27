import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      READFLOW_DOMAIN: 'example.com',
      READFLOW_GITHUB_REPO: 'example/readflow',
    },
  },
});
