import * as SecureStore from 'expo-secure-store';

const KEY = 'session.token';

export interface TokenStorage {
  read(): Promise<string | null>;
  save(token: string): Promise<void>;
  clear(): Promise<void>;
}

/** iOS Keychain / Android Keystore. */
export const tokenStorage: TokenStorage = {
  read: () => SecureStore.getItemAsync(KEY),
  save: (token) => SecureStore.setItemAsync(KEY, token),
  clear: () => SecureStore.deleteItemAsync(KEY),
};
