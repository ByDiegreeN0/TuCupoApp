import { elegirFuente } from '@/compartido/infraestructura/fuenteDatos';

import type { RepositorioClientes } from '../dominio/RepositorioClientes';
import { RepositorioClientesMock } from './RepositorioClientesMock';

export const repositorioClientes = elegirFuente<RepositorioClientes>('RepositorioClientes', {
  mock: () => new RepositorioClientesMock(),
});
