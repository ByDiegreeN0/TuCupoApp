import { useQuery } from '@tanstack/react-query';

import { repositorioPreguntas } from '../infraestructura/repositorio';

export function usePreguntas() {
  return useQuery({
    queryKey: ['preguntas'],
    queryFn: () => repositorioPreguntas.listar(),
    staleTime: 10 * 60_000,
  });
}
