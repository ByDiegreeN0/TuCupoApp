import { z } from 'zod';

import { textos } from '@/compartido/textos/es';
import { claveDia } from '@/compartido/utilidades/fechas';

const { validacion } = textos;

export const nombrePersona = z.string().trim().min(3, validacion.nombre).max(80, validacion.nombre);

export const correo = z.string().trim().toLowerCase().pipe(z.email(validacion.correo));

export const telefono = z
  .string()
  .transform((valor) => valor.replace(/\s/g, ''))
  .pipe(z.string().regex(/^\d{10}$/, validacion.telefono));

export const claveNueva = z
  .string()
  .min(8, validacion.clave)
  .regex(/[a-z]/i, validacion.clave)
  .regex(/\d/, validacion.clave);

/** Lo que se escribe (DD/MM/AAAA) pasa a día ISO; vacío pasa a null. */
export const fechaOpcional = z.string().transform((valor, contexto) => {
  if (valor.trim() === '') return null;
  const [, dia, mes, anio] = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor.trim()) ?? [];
  const iso = `${anio}-${mes}-${dia}`;
  const fecha = new Date(`${iso}T00:00:00.000Z`);
  // Date acepta el 31 de febrero moviéndolo a marzo: se compara para descartarlo.
  const existe = !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(iso);
  if (!existe || iso > claveDia(new Date()) || iso < '1900-01-01') {
    contexto.addIssue({ code: 'custom', message: validacion.fecha });
    return z.NEVER;
  }
  return iso;
});

/** Agrega las barras mientras se escribe: "2512" -> "25/12". */
export function enmascararFecha(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  return [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4)].filter(Boolean).join('/');
}

export function fechaVisible(dia: string | null): string {
  return dia ? dia.split('-').reverse().join('/') : '';
}
