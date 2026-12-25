import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { opcionesPaginadas, unirPaginas } from '@/compartido/infraestructura/listaPaginada';

import { repositorioClientes } from '../infraestructura/repositorio';

export function useClientes(busqueda: string) {
  return useInfiniteQuery({
    ...opcionesPaginadas,
    queryKey: ['clientes', 'lista', busqueda],
    queryFn: ({ pageParam }) => repositorioClientes.listar({ busqueda, pagina: pageParam }),
    select: unirPaginas,
    placeholderData: keepPreviousData,
  });
}

export function useCliente(id: string) {
  return useQuery({
    queryKey: ['clientes', 'detalle', id],
    queryFn: () => repositorioClientes.obtener(id),
  });
}
