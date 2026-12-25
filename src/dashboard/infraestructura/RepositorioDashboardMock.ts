import { credenciales } from '@/compartido/infraestructura/credenciales';
import { servidor } from '@/servidor-simulado';

import type { ConsultaResumen, RepositorioDashboard } from '../dominio/resumen';

export class RepositorioDashboardMock implements RepositorioDashboard {
  obtener = (consulta: ConsultaResumen) =>
    servidor.dashboard.obtener(credenciales.token(), consulta);
}
