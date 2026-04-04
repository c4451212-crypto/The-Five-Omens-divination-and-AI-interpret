import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const sha = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.GITHUB_SHA ?? 'local';

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_BUILD__: JSON.stringify(sha === 'local' ? 'local' : sha.slice(0, 7))
  }
});

