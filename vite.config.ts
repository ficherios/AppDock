import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base './' работает и на username.github.io/repo/, и на своём домене
export default defineConfig({ plugins: [react()], base: './' });
