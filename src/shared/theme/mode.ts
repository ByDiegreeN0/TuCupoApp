import Constants from 'expo-constants';

/** Whether the app starts light or dark, before knowing the business. Written by `npm run brand`. */
export const THEME_MODE = Constants.expoConfig?.userInterfaceStyle === 'light' ? 'light' : 'dark';
