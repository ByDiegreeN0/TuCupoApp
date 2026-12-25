import { elegirFuente } from '@/compartido/infraestructura/fuenteDatos';

import type { RepositorioPreguntas } from '../dominio/preguntaFrecuente';
import { RepositorioPreguntasMock } from './RepositorioPreguntasMock';

export const repositorioPreguntas = elegirFuente<RepositorioPreguntas>('RepositorioPreguntas', {
  mock: () => new RepositorioPreguntasMock(),
});
