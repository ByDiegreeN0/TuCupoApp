import { crearServidor } from './servidor';

export { CUENTAS_DE_PRUEBA } from './servidor';

/** Única instancia: comparte los datos entre todos los repositorios mock. */
export const servidor = crearServidor({
  tasaError: Number(process.env.EXPO_PUBLIC_MOCK_TASA_ERROR ?? 0) || 0,
});
