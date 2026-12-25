import { elegirFuente } from '@/compartido/infraestructura/fuenteDatos';

import type { RepositorioCuenta } from '../dominio/RepositorioCuenta';
import { RepositorioCuentaMock } from './RepositorioCuentaMock';

export const repositorioCuenta = elegirFuente<RepositorioCuenta>('RepositorioCuenta', {
  mock: () => new RepositorioCuentaMock(),
});
