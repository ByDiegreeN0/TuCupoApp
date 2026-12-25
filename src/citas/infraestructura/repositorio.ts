import { elegirFuente } from '@/compartido/infraestructura/fuenteDatos';

import type { RepositorioCitas } from '../dominio/RepositorioCitas';
import { RepositorioCitasMock } from './RepositorioCitasMock';

export const repositorioCitas = elegirFuente<RepositorioCitas>('RepositorioCitas', {
  mock: () => new RepositorioCitasMock(),
});
