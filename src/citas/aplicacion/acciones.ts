import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CitaConDetalle } from '../dominio/cita';
import type { NuevaCita } from '../dominio/RepositorioCitas';
import { repositorioCitas } from '../infraestructura/repositorio';

/**
 * Un cambio en la agenda afecta listas, dashboard, visitas del cliente y horas
 * libres. Se marca todo como vencido; solo se vuelve a pedir lo que está en pantalla.
 */
function useAccionCita<Variables>(accion: (datos: Variables) => Promise<CitaConDetalle>) {
  const consultas = useQueryClient();
  return useMutation({
    mutationFn: accion,
    // El detalle muestra el cambio al instante, sin esperar la nueva consulta.
    onSuccess: (cita) => consultas.setQueryData(['citas', 'detalle', cita.id], cita),
    onSettled: () => consultas.invalidateQueries(),
  });
}

export const useAgendarCita = () =>
  useAccionCita((datos: NuevaCita) => repositorioCitas.crear(datos));

export const useEditarCita = (id: string) =>
  useAccionCita((cambios: Partial<NuevaCita>) => repositorioCitas.editar(id, cambios));

export const useCompletarCita = (id: string) =>
  useAccionCita<void>(() => repositorioCitas.completar(id));

export const useCancelarCita = (id: string) =>
  useAccionCita((motivo: string) => repositorioCitas.cancelar(id, motivo));
