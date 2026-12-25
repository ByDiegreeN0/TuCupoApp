export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  foto: string | null;
}

/** Respuesta del backend. Los nombres en inglés son parte del contrato. */
export interface RespuestaPermisos {
  user: Usuario;
  roles: string[];
  permissions: string[];
}

export interface RespuestaAcceso extends RespuestaPermisos {
  token: string;
}

export interface Credenciales {
  correo: string;
  clave: string;
}

export interface DatosRegistro extends Credenciales {
  nombre: string;
  telefono: string;
}
