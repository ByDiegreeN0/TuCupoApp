import Constants from 'expo-constants';

/** Whether the active palette is light or dark. Written by `npm run brand` in app.json. */
export const THEME_MODE = Constants.expoConfig?.userInterfaceStyle === 'light' ? 'light' : 'dark';
