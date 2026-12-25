import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { ConsultaResumen } from '../dominio/resumen';
import { repositorioDashboard } from '../infraestructura/repositorio';

export function useResumen(consulta: ConsultaResumen) {
  return useQuery({
    queryKey: ['dashboard', consulta],
    queryFn: () => repositorioDashboard.obtener(consulta),
    placeholderData: keepPreviousData,
  });
}
