import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';

import { pestanaInicial } from '../dominio/pestanaInicial';
import { useSesion } from './useSesion';

/** Pestaña con la que empieza esta persona, según sus permisos. */
export function usePestanaInicial() {
  return pestanaInicial(useSesion((sesion) => sesion.permisos));
}

export function useRutaInicial() {
  const pestana = usePestanaInicial();
  const activa = useSesion((sesion) => sesion.estado === 'activa');
  return activa ? (`/${pestana}` as const) : '/iniciar-sesion';
}

/**
 * Al iniciar sesión abre la pestaña que corresponde. Con una sesión restaurada no hace nada:
 * si la app se abrió por un enlace, se respeta ese destino.
 */
export function useEntrarTrasIniciarSesion() {
  const router = useRouter();
  const ruta = useRutaInicial();
  const activa = useSesion((sesion) => sesion.estado === 'activa');
  const estabaActiva = useRef(activa);

  useEffect(() => {
    if (activa && !estabaActiva.current) router.replace(ruta);
    estabaActiva.current = activa;
  }, [activa, ruta, router]);
}
