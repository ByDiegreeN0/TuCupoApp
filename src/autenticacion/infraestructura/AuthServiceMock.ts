import { credenciales } from '@/compartido/infraestructura/credenciales';
import { servidor } from '@/servidor-simulado';

import type { AuthService } from '../dominio/AuthService';

export class AuthServiceMock implements AuthService {
  iniciarSesion = servidor.auth.iniciarSesion;
  registrar = servidor.auth.registrar;
  cerrarSesion = () => servidor.auth.cerrarSesion(credenciales.token());
}
