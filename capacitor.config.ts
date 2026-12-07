import type { CapacitorConfig } from '@capacitor/cli';

// Identifiant définitif de l'appli dans les stores : ne plus le changer après la première publication.
const config: CapacitorConfig = {
  appId: 'fr.centconvictions.app',
  appName: '100 Convictions',
  webDir: 'dist',
  backgroundColor: '#0b1022',
  ios: { contentInset: 'never' },
};

export default config;
