import { credenciales } from '@/compartido/infraestructura/credenciales';
import { servidor } from '@/servidor-simulado';

import type { RepositorioPreguntas } from '../dominio/preguntaFrecuente';

export class RepositorioPreguntasMock implements RepositorioPreguntas {
  listar = () => servidor.preguntas.listar(credenciales.token());
}
