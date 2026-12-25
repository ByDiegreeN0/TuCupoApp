import type { Href } from 'expo-router';

/** Rutas con parámetros, para no armar textos a mano en cada pantalla. */
export const rutas = {
  agendar: (servicioId?: string): Href => ({ pathname: '/agendar', params: { servicioId } }),
  cita: (id: string): Href => ({ pathname: '/citas/[id]', params: { id } }),
  editarCita: (id: string): Href => ({ pathname: '/citas/[id]/editar', params: { id } }),
  cliente: (id: string): Href => ({ pathname: '/clientes/[id]', params: { id } }),
  servicio: (id: string): Href => ({ pathname: '/servicios/[id]', params: { id } }),
};
