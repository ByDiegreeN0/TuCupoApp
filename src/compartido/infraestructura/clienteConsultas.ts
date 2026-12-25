import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { codigoDeError } from '@/compartido/dominio/errores';

let alPerderSesion: () => void = () => {};

/** `autenticacion` indica aquí qué hacer cuando el backend responde que la sesión no vale. */
export function cuandoSePierdaLaSesion(accion: () => void): void {
  alPerderSesion = accion;
}

function vigilarSesion(error: unknown): void {
  if (codigoDeError(error) === 'NO_AUTENTICADO') alPerderSesion();
}

export const clienteConsultas = new QueryClient({
  queryCache: new QueryCache({ onError: vigilarSesion }),
  mutationCache: new MutationCache({ onError: vigilarSesion }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Solo vale la pena repetir una falla de red; las demás darían el mismo resultado.
      retry: (intentos, error) => intentos < 1 && codigoDeError(error) === 'RED',
      retryDelay: 600,
    },
    mutations: { retry: false },
  },
});
