import { credenciales } from '@/compartido/infraestructura/credenciales';
import { servidor } from '@/servidor-simulado';

import type { PermissionsService } from '../dominio/PermissionsService';

export class PermissionsServiceMock implements PermissionsService {
  obtener = () => servidor.auth.permisos(credenciales.token());
}
