import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// R12: servido na rede local (host: true) em porta fixa.
const rede = { host: true, port: 5173, strictPort: true };

export default defineConfig({
  plugins: [react()],
  server: rede,
  preview: rede,
});
