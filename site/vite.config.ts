import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base relative : le même dossier dist marche à la racine d'un domaine ou dans un sous-dossier
export default defineConfig({ base: './', plugins: [react()], build: { chunkSizeWarningLimit: 700 } });
