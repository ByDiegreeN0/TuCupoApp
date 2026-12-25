import type { Permiso } from '@/autenticacion/dominio/permisos';

export type RolSimulado = 'ADMIN' | 'CLIENTE';

/** Qué puede hacer cada rol. En producción esta tabla vive en el backend. */
export const PERMISOS_POR_ROL: Record<RolSimulado, Permiso[]> = {
  ADMIN: [
    'dashboard.read',
    'clients.read',
    'services.read',
    'services.write',
    'appointments.read',
    'appointments.write',
    'account.read',
    'account.write',
  ],
  CLIENTE: [
    'services.read',
    'appointments.own.read',
    'appointments.own.create',
    'appointments.own.cancel',
    'account.read',
    'account.write',
    'faq.read',
  ],
};
