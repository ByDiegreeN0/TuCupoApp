import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSesion } from '@/autenticacion';
import { esImagenLocal } from '@/compartido/dominio/ServicioImagenes';
import { servicioImagenes } from '@/compartido/infraestructura/servicioImagenes';

import type { DatosPerfil } from '../dominio/perfil';
import { repositorioCuenta } from '../infraestructura/repositorio';

export function usePerfil() {
  return useQuery({ queryKey: ['cuenta'], queryFn: () => repositorioCuenta.obtener() });
}

export function useActualizarPerfil() {
  const consultas = useQueryClient();
  const actualizarUsuario = useSesion((sesion) => sesion.actualizarUsuario);
  return useMutation({
    mutationFn: async (datos: DatosPerfil) => {
      const { foto } = datos;
      const definitiva = foto && esImagenLocal(foto) ? await servicioImagenes.subir(foto) : foto;
      return repositorioCuenta.actualizar({ ...datos, foto: definitiva });
    },
    onSuccess: ({ nombre, telefono, foto }) => {
      actualizarUsuario({ nombre, telefono, foto });
      return consultas.invalidateQueries();
    },
  });
}
