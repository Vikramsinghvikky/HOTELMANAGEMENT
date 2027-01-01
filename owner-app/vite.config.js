import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  server: { port: 5175 },
  esbuild:
    mode === 'production'
      ? { drop: ['debugger'], pure: ['console.log', 'console.debug'] }
      : undefined,
}));
