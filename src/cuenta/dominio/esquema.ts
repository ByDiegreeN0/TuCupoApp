import { z } from 'zod';

import { fechaOpcional, nombrePersona, telefono } from '@/compartido/dominio/validaciones';

export const esquemaPerfil = z.object({
  nombre: nombrePersona,
  telefono,
  fechaNacimiento: fechaOpcional,
  foto: z.string().nullable(),
});
