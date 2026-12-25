import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { opcionesPaginadas, unirPaginas } from '@/compartido/infraestructura/listaPaginada';

import type { ConsultaDisponibilidad, FiltrosCitas } from '../dominio/RepositorioCitas';
import { repositorioCitas } from '../infraestructura/repositorio';

type FiltrosLista = Omit<FiltrosCitas, 'pagina'>;

export function useCitas(filtros: FiltrosLista) {
  return useInfiniteQuery({
    ...opcionesPaginadas,
    queryKey: ['citas', 'lista', filtros],
    queryFn: ({ pageParam }) => repositorioCitas.listar({ ...filtros, pagina: pageParam }),
    select: unirPaginas,
    placeholderData: keepPreviousData,
  });
}

export function useCita(id: string) {
  return useQuery({
    queryKey: ['citas', 'detalle', id],
    queryFn: () => repositorioCitas.obtener(id),
  });
}

export function useHorario() {
  return useQuery({
    queryKey: ['citas', 'horario'],
    queryFn: () => repositorioCitas.horario(),
    staleTime: 10 * 60_000,
  });
}

/** Las horas libres cambian con cada reserva ajena: nunca se dan por buenas desde la memoria. */
export function useDisponibilidad(consulta: Partial<ConsultaDisponibilidad>) {
  const { dia, servicioId, excluirCitaId } = consulta;
  return useQuery({
    queryKey: ['citas', 'disponibilidad', dia, servicioId, excluirCitaId],
    queryFn: () =>
      repositorioCitas.disponibilidad({
        dia: dia ?? '',
        servicioId: servicioId ?? '',
        excluirCitaId,
      }),
    enabled: Boolean(dia && servicioId),
    staleTime: 0,
    gcTime: 0,
  });
}
