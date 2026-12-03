import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// porta 5173 é a liberada no CORS do backend
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
