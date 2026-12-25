import * as SecureStore from 'expo-secure-store';

const CLAVE = 'sesion.token';

export interface AlmacenToken {
  leer(): Promise<string | null>;
  guardar(token: string): Promise<void>;
  borrar(): Promise<void>;
}

/** Llavero de iOS / Keystore de Android. */
export const almacenToken: AlmacenToken = {
  leer: () => SecureStore.getItemAsync(CLAVE),
  guardar: (token) => SecureStore.setItemAsync(CLAVE, token),
  borrar: () => SecureStore.deleteItemAsync(CLAVE),
};
