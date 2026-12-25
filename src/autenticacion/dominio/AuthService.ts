import type { Credenciales, DatosRegistro, RespuestaAcceso } from './sesion';

export interface AuthService {
  iniciarSesion(credenciales: Credenciales): Promise<RespuestaAcceso>;
  registrar(datos: DatosRegistro): Promise<RespuestaAcceso>;
  cerrarSesion(): Promise<void>;
}
