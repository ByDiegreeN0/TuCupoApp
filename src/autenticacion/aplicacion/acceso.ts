import { useMutation } from '@tanstack/react-query';

import { useSesion } from './useSesion';

export function useIniciarSesion() {
  return useMutation({ mutationFn: useSesion((sesion) => sesion.iniciar) });
}

export function useRegistrarse() {
  return useMutation({ mutationFn: useSesion((sesion) => sesion.registrar) });
}
