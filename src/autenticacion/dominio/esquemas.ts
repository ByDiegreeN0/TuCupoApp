import { z } from 'zod';

import { claveNueva, correo, nombrePersona, telefono } from '@/compartido/dominio/validaciones';
import { textos } from '@/compartido/textos/es';

const { validacion } = textos;

export const esquemaIngreso = z.object({
  correo,
  clave: z.string().min(1, validacion.requerido),
});

export const esquemaRegistro = z
  .object({ nombre: nombrePersona, correo, telefono, clave: claveNueva, repetirClave: z.string() })
  .refine(({ clave, repetirClave }) => clave === repetirClave, {
    path: ['repetirClave'],
    message: validacion.claveDistinta,
  });
