import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { NuevaCita } from '../dominio/RepositorioCitas';
import { repositorioCitas } from '../infraestructura/repositorio';

/**
 * Un cambio en la agenda afecta listas, dashboard, visitas del cliente y horas
 * libres. Se marca todo como vencido; solo se vuelve a pedir lo que está en pantalla.
 */
function useAccionCita<Variables, Resultado>(accion: (datos: Variables) => Promise<Resultado>) {
  const consultas = useQueryClient();
  return useMutation({
    mutationFn: accion,
    onSettled: () => consultas.invalidateQueries(),
  });
}

export const useAgendarCita = () =>
  useAccionCita((datos: NuevaCita) => repositorioCitas.crear(datos));

export const useEditarCita = (id: string) =>
  useAccionCita((cambios: Partial<NuevaCita>) => repositorioCitas.editar(id, cambios));

export const useCompletarCita = (id: string) =>
  useAccionCita<void, unknown>(() => repositorioCitas.completar(id));

export const useCancelarCita = (id: string) =>
  useAccionCita((motivo: string) => repositorioCitas.cancelar(id, motivo));
