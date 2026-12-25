import { elegirFuente } from '@/compartido/infraestructura/fuenteDatos';

import type { RepositorioDashboard } from '../dominio/resumen';
import { RepositorioDashboardMock } from './RepositorioDashboardMock';

export const repositorioDashboard = elegirFuente<RepositorioDashboard>('RepositorioDashboard', {
  mock: () => new RepositorioDashboardMock(),
});
