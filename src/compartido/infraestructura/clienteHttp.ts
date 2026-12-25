import { ErrorApp, type CodigoError } from '@/compartido/dominio/errores';

import { credenciales } from './credenciales';

type Parametros = Record<string, string | number | boolean | undefined>;

interface Opciones {
  base: string;
  token: () => string | null;
  pedir?: (url: string, opciones: RequestInit) => Promise<Response>;
  tiempoMaximo?: number;
}

const CODIGOS: ReadonlySet<string> = new Set<CodigoError>([
  'NO_AUTENTICADO',
  'CREDENCIALES_INVALIDAS',
  'CORREO_EN_USO',
  'SIN_PERMISO',
  'NO_ENCONTRADO',
  'VALIDACION',
  'FECHA_PASADA',
  'FUERA_DE_HORARIO',
  'CONFLICTO_HORARIO',
  'CITA_NO_PENDIENTE',
  'SERVICIO_INACTIVO',
]);

const POR_ESTADO: Record<number, CodigoError> = {
  400: 'VALIDACION',
  401: 'NO_AUTENTICADO',
  403: 'SIN_PERMISO',
  404: 'NO_ENCONTRADO',
  422: 'VALIDACION',
};

function aErrorApp(estado: number, cuerpo: unknown): ErrorApp {
  const { codigo, mensaje } =
    (cuerpo as { error?: { codigo?: string; mensaje?: string } } | undefined)?.error ?? {};
  if (codigo && CODIGOS.has(codigo)) return new ErrorApp(codigo as CodigoError, mensaje);
  return new ErrorApp(POR_ESTADO[estado] ?? 'DESCONOCIDO', mensaje);
}

function interpretar(texto: string): unknown {
  if (!texto) return undefined;
  try {
    return JSON.parse(texto);
  } catch {
    return undefined;
  }
}

/** Cliente para las implementaciones HTTP: agrega el token y traduce errores a ErrorApp. */
export function crearClienteHttp({ base, token, pedir = fetch, tiempoMaximo = 15_000 }: Opciones) {
  const raiz = base.replace(/\/+$/, '');

  async function enviar<T>(metodo: string, url: string, cuerpo?: unknown): Promise<T> {
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), tiempoMaximo);
    const esFormulario = cuerpo instanceof FormData;
    const autorizacion = token();
    try {
      const respuesta = await pedir(raiz + url, {
        method: metodo,
        signal: control.signal,
        headers: {
          Accept: 'application/json',
          ...(cuerpo !== undefined && !esFormulario && { 'Content-Type': 'application/json' }),
          ...(autorizacion && { Authorization: `Bearer ${autorizacion}` }),
        },
        body: cuerpo === undefined ? undefined : esFormulario ? cuerpo : JSON.stringify(cuerpo),
      });
      const datos = interpretar(await respuesta.text());
      if (!respuesta.ok) throw aErrorApp(respuesta.status, datos);
      return datos as T;
    } catch (error) {
      throw error instanceof ErrorApp ? error : new ErrorApp('RED');
    } finally {
      clearTimeout(temporizador);
    }
  }

  function conParametros(ruta: string, parametros: Parametros): string {
    const pares = Object.entries(parametros)
      .filter(([, valor]) => valor !== undefined && valor !== '')
      .map(([clave, valor]) => `${encodeURIComponent(clave)}=${encodeURIComponent(String(valor))}`);
    return pares.length > 0 ? `${ruta}?${pares.join('&')}` : ruta;
  }

  return {
    get: <T>(ruta: string, parametros: Parametros = {}) =>
      enviar<T>('GET', conParametros(ruta, parametros)),
    post: <T>(ruta: string, cuerpo?: unknown) => enviar<T>('POST', ruta, cuerpo),
    put: <T>(ruta: string, cuerpo: unknown) => enviar<T>('PUT', ruta, cuerpo),
    patch: <T>(ruta: string, cuerpo: unknown) => enviar<T>('PATCH', ruta, cuerpo),
    delete: <T>(ruta: string) => enviar<T>('DELETE', ruta),
  };
}

export type ClienteHttp = ReturnType<typeof crearClienteHttp>;

export const clienteHttp = crearClienteHttp({
  base: process.env.EXPO_PUBLIC_API_URL ?? '',
  token: credenciales.token,
});
