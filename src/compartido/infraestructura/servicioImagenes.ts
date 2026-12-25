import { servidor } from '@/servidor-simulado';

import type { ServicioImagenes } from '../dominio/ServicioImagenes';
import { credenciales } from './credenciales';
import { elegirFuente } from './fuenteDatos';

export const servicioImagenes: ServicioImagenes = elegirFuente('ServicioImagenes', {
  mock: () => ({ subir: (uri) => servidor.imagenes.subir(credenciales.token(), uri) }),
});
