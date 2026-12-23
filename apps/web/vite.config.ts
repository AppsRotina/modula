import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // celulares mais antigos: gera código que navegadores de 2020 em diante entendem
  build: { target: ['es2020', 'chrome87', 'safari14', 'firefox78'], cssTarget: ['chrome87', 'safari14'] },
  server: { port: 5174, host: '127.0.0.1', fs: { allow: ['../..'] } },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', '../../supabase/functions/**/*.test.ts'],
  },
});
