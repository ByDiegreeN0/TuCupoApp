export interface Perfil {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  foto: string | null;
  /** Día "AAAA-MM-DD". */
  fechaNacimiento: string | null;
}

/** El correo identifica la cuenta y no se edita desde la app. */
export type DatosPerfil = Omit<Perfil, 'id' | 'correo'>;
