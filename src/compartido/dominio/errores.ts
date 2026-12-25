export type CodigoError =
  | 'NO_AUTENTICADO'
  | 'CREDENCIALES_INVALIDAS'
  | 'CORREO_EN_USO'
  | 'SIN_PERMISO'
  | 'NO_ENCONTRADO'
  | 'VALIDACION'
  | 'FECHA_PASADA'
  | 'FUERA_DE_HORARIO'
  | 'CONFLICTO_HORARIO'
  | 'CITA_NO_PENDIENTE'
  | 'SERVICIO_INACTIVO'
  | 'RED'
  | 'DESCONOCIDO';

/** Único tipo de error que cruza de infraestructura y dominio hacia la interfaz. */
export class ErrorApp extends Error {
  readonly codigo: CodigoError;

  constructor(codigo: CodigoError, detalle?: string) {
    super(detalle ?? codigo);
    this.name = 'ErrorApp';
    this.codigo = codigo;
  }
}

export function codigoDeError(error: unknown): CodigoError {
  return error instanceof ErrorApp ? error.codigo : 'DESCONOCIDO';
}
