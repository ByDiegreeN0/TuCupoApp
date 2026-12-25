import { elegirFuente } from '@/compartido/infraestructura/fuenteDatos';

import type { AuthService } from '../dominio/AuthService';
import type { PermissionsService } from '../dominio/PermissionsService';
import { AuthServiceMock } from './AuthServiceMock';
import { PermissionsServiceMock } from './PermissionsServiceMock';

export const authService: AuthService = elegirFuente<AuthService>('AuthService', {
  mock: () => new AuthServiceMock(),
});

export const permissionsService: PermissionsService = elegirFuente<PermissionsService>(
  'PermissionsService',
  { mock: () => new PermissionsServiceMock() },
);
