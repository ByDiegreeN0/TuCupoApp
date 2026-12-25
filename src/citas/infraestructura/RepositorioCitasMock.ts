import { credenciales } from '@/compartido/infraestructura/credenciales';
import { servidor } from '@/servidor-simulado';

import type {
  ConsultaDisponibilidad,
  FiltrosCitas,
  NuevaCita,
  RepositorioCitas,
} from '../dominio/RepositorioCitas';

const { citas } = servidor;
const { token } = credenciales;

export class RepositorioCitasMock implements RepositorioCitas {
  listar = (filtros: FiltrosCitas) => citas.listar(token(), filtros);
  obtener = (id: string) => citas.obtener(token(), id);
  crear = (datos: NuevaCita) => citas.crear(token(), datos);
  editar = (id: string, cambios: Partial<NuevaCita>) => citas.editar(token(), id, cambios);
  completar = (id: string) => citas.completar(token(), id);
  cancelar = (id: string, motivo: string) => citas.cancelar(token(), id, motivo);
  horario = () => citas.horario(token());
  disponibilidad = (consulta: ConsultaDisponibilidad) => citas.disponibilidad(token(), consulta);
}
