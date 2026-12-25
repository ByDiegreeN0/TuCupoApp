import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { esImagenLocal } from '@/compartido/dominio/ServicioImagenes';
import { servicioImagenes } from '@/compartido/infraestructura/servicioImagenes';

import type { FiltrosServicios } from '../dominio/RepositorioServicios';
import type { DatosServicio } from '../dominio/servicio';
import { repositorioServicios } from '../infraestructura/repositorio';

export function useServicios(filtros: FiltrosServicios = {}) {
  return useQuery({
    queryKey: ['servicios', 'lista', filtros],
    queryFn: () => repositorioServicios.listar(filtros),
  });
}

export function useServicio(id: string) {
  return useQuery({
    queryKey: ['servicios', 'detalle', id],
    queryFn: () => repositorioServicios.obtener(id),
  });
}

/** Crea si no hay id; si la imagen es nueva, primero la sube. */
export function useGuardarServicio(id?: string) {
  const consultas = useQueryClient();
  return useMutation({
    mutationFn: async (datos: DatosServicio) => {
      const { imagen } = datos;
      const definitiva =
        imagen && esImagenLocal(imagen) ? await servicioImagenes.subir(imagen) : imagen;
      const completos = { ...datos, imagen: definitiva };
      return id
        ? repositorioServicios.actualizar(id, completos)
        : repositorioServicios.crear(completos);
    },
    onSuccess: () => consultas.invalidateQueries(),
  });
}

export function useEliminarServicio() {
  const consultas = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repositorioServicios.eliminar(id),
    // El detalle del servicio borrado ya no existe: se descarta en lugar de volver a pedirlo.
    onSuccess: (_resultado, id) => {
      consultas.removeQueries({ queryKey: ['servicios', 'detalle', id] });
      return consultas.invalidateQueries({ queryKey: ['servicios', 'lista'] });
    },
  });
}
