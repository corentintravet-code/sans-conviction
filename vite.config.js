import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
// BASE_PATH permet de publier le jeu dans un sous-dossier (ex. GitHub Pages : /sans-conviction/).
const base = process.env.BASE_PATH ?? '/';
export default defineConfig({
    base,
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['icons/*.png', 'icons/*.svg'],
            manifest: {
                name: '100 Convictions',
                short_name: '100 Convictions',
                description: 'Convaincs sans être convaincu. Jeu de débat entre amis, sur un seul téléphone.',
                lang: 'fr',
                start_url: base,
                scope: base,
                display: 'standalone',
                orientation: 'portrait',
                background_color: '#0b1022',
                theme_color: '#0b1022',
                icons: [
                    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                    { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                ],
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,svg,png,json,woff2}'],
                navigateFallback: 'index.html',
            },
        }),
    ],
    test: {
        include: ['tests/**/*.test.ts'],
        environment: 'node',
    },
});
