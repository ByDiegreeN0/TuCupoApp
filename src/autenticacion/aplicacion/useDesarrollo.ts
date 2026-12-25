import { useState } from 'react';

import { clienteConsultas } from '@/compartido/infraestructura/clienteConsultas';

import { desarrollo } from '../infraestructura/desarrollo';
import { useSesion } from './useSesion';

/** Atajos para probar. Devuelve null fuera de desarrollo o con el backend real. */
export function useDesarrollo() {
  const [redCaida, setRedCaida] = useState(desarrollo?.fallaLaRed() ?? false);
  const [cambiando, setCambiando] = useState(false);
  if (!desarrollo) return null;
  const { cuentas, simularFalla } = desarrollo;

  return {
    redCaida,
    cambiando,
    simularFalla: (fallar: boolean) => {
      simularFalla(fallar);
      setRedCaida(fallar);
      // Vuelve a pedir lo que esté en pantalla para ver el efecto de inmediato.
      void clienteConsultas.resetQueries();
    },
    entrarComo: async (quien: keyof typeof cuentas) => {
      setCambiando(true);
      try {
        const { estado, cerrar, iniciar } = useSesion.getState();
        if (estado === 'activa') await cerrar();
        await iniciar(cuentas[quien]);
      } finally {
        setCambiando(false);
      }
    },
  };
}
