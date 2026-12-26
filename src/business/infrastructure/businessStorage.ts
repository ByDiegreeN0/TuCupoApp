import * as SecureStore from 'expo-secure-store';

const KEY = 'last.business';

/** The last business seen on this phone, as text. */
export const businessStorage = {
  read: () => SecureStore.getItemAsync(KEY),
  save: (business: string) => SecureStore.setItemAsync(KEY, business),
};
