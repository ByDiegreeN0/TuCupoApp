import type { Href } from 'expo-router';

/** Routes with params, so screens do not build paths by hand. */
export const routes = {
  book: (serviceId?: string): Href => ({ pathname: '/book', params: { serviceId } }),
  appointment: (id: string): Href => ({ pathname: '/appointments/[id]', params: { id } }),
  editAppointment: (id: string): Href => ({ pathname: '/appointments/[id]/edit', params: { id } }),
  client: (id: string): Href => ({ pathname: '/clients/[id]', params: { id } }),
  service: (id: string): Href => ({ pathname: '/services/[id]', params: { id } }),
};
