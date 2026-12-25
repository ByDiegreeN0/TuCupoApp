interface Implementaciones<T> {
  mock: () => T;
  /** Se agrega al conectar el backend. Ver docs/CONECTAR_BACKEND.md. */
  api?: () => T;
}

/** Decide de dónde salen los datos según EXPO_PUBLIC_DATA_SOURCE (mock | api). */
export function elegirFuente<T>(
  nombre: string,
  { mock, api }: Implementaciones<T>,
  fuente: string | undefined = process.env.EXPO_PUBLIC_DATA_SOURCE,
): T {
  if (!fuente || fuente === 'mock') return mock();
  if (fuente !== 'api') {
    throw new Error(`EXPO_PUBLIC_DATA_SOURCE debe ser "mock" o "api", no "${fuente}".`);
  }
  if (!api) {
    throw new Error(`Falta la implementación HTTP de ${nombre}. Ver docs/CONECTAR_BACKEND.md.`);
  }
  return api();
}
