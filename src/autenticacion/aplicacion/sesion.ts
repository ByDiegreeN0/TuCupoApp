import { create } from 'zustand';

import { codigoDeError } from '@/compartido/dominio/errores';
import { credenciales } from '@/compartido/infraestructura/credenciales';

import type { AuthService } from '../dominio/AuthService';
import type { PermissionsService } from '../dominio/PermissionsService';
import { normalizarPermisos, type Permiso } from '../dominio/permisos';
import type { Credenciales, DatosRegistro, RespuestaPermisos, Usuario } from '../dominio/sesion';

export type EstadoSesion = 'cargando' | 'anonima' | 'activa' | 'error';

interface Dependencias {
  auth: AuthService;
  permisos: PermissionsService;
  tokens: {
    leer(): Promise<string | null>;
    guardar(token: string): Promise<void>;
    borrar(): Promise<void>;
  };
  /** Limpieza al salir: por ejemplo, vaciar los datos en memoria. */
  alCerrar: () => void;
}

export interface Sesion {
  estado: EstadoSesion;
  usuario: Usuario | null;
  roles: string[];
  /** null = sin cargar, que equivale a no tener ningún permiso. */
  permisos: Permiso[] | null;
  restaurar(): Promise<void>;
  iniciar(datos: Credenciales): Promise<void>;
  registrar(datos: DatosRegistro): Promise<void>;
  cerrar(): Promise<void>;
  actualizarUsuario(cambios: Partial<Usuario>): void;
}

const SIN_SESION = { usuario: null, roles: [], permisos: null };

const desdeRespuesta = ({ user, roles, permissions }: RespuestaPermisos) => ({
  estado: 'activa' as const,
  usuario: user,
  roles,
  permisos: normalizarPermisos(permissions),
});

export function crearSesion({ auth, permisos, tokens, alCerrar }: Dependencias) {
  return create<Sesion>()((set) => {
    async function olvidar() {
      credenciales.fijar(null);
      set({ estado: 'anonima', ...SIN_SESION });
      alCerrar();
      await tokens.borrar();
    }

    return {
      estado: 'cargando',
      ...SIN_SESION,

      restaurar: async () => {
        set({ estado: 'cargando', ...SIN_SESION });
        const token = await tokens.leer().catch(() => null);
        if (!token) {
          set({ estado: 'anonima' });
          return;
        }
        credenciales.fijar(token);
        try {
          set(desdeRespuesta(await permisos.obtener()));
        } catch (error) {
          if (codigoDeError(error) === 'NO_AUTENTICADO') await olvidar();
          else set({ estado: 'error' });
        }
      },

      iniciar: async (datos) => {
        const { token, ...respuesta } = await auth.iniciarSesion(datos);
        await tokens.guardar(token);
        credenciales.fijar(token);
        set(desdeRespuesta(respuesta));
      },

      registrar: async (datos) => {
        const { token, ...respuesta } = await auth.registrar(datos);
        await tokens.guardar(token);
        credenciales.fijar(token);
        set(desdeRespuesta(respuesta));
      },

      cerrar: async () => {
        // Se avisa al backend, pero salir no depende de que responda.
        auth.cerrarSesion().catch(() => {});
        await olvidar();
      },

      actualizarUsuario: (cambios) =>
        set(({ usuario }) => ({ usuario: usuario && { ...usuario, ...cambios } })),
    };
  });
}
