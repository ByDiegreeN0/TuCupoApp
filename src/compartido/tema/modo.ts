import Constants from 'expo-constants';

/** Si la paleta activa es clara u oscura. Lo escribe `npm run marca` en app.json. */
export const MODO = Constants.expoConfig?.userInterfaceStyle === 'light' ? 'light' : 'dark';
