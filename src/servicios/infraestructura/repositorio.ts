import { elegirFuente } from '@/compartido/infraestructura/fuenteDatos';

import type { RepositorioServicios } from '../dominio/RepositorioServicios';
import { RepositorioServiciosMock } from './RepositorioServiciosMock';

export const repositorioServicios = elegirFuente<RepositorioServicios>('RepositorioServicios', {
  mock: () => new RepositorioServiciosMock(),
});
