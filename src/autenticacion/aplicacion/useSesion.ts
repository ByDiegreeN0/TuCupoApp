import {
  clienteConsultas,
  cuandoSePierdaLaSesion,
} from '@/compartido/infraestructura/clienteConsultas';

import { almacenToken } from '../infraestructura/almacenToken';
import { authService, permissionsService } from '../infraestructura/servicios';
import { crearSesion } from './sesion';

export const useSesion = crearSesion({
  auth: authService,
  permisos: permissionsService,
  tokens: almacenToken,
  // Los datos de una persona nunca deben quedar a la vista de la siguiente.
  alCerrar: () => clienteConsultas.clear(),
});

cuandoSePierdaLaSesion(() => {
  const { estado, cerrar } = useSesion.getState();
  if (estado === 'activa') void cerrar();
});
