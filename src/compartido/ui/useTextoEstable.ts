import { useEffect, useState } from 'react';

const ESPERA = 300;

/** Devuelve el texto cuando se deja de escribir, para no consultar el servidor en cada tecla. */
export function useTextoEstable(texto: string): string {
  const [estable, setEstable] = useState(texto);
  useEffect(() => {
    const espera = setTimeout(() => setEstable(texto), ESPERA);
    return () => clearTimeout(espera);
  }, [texto]);
  return estable;
}
