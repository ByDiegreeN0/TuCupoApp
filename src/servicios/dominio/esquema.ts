import { z } from 'zod';

import { textos } from '@/compartido/textos/es';
import { conMiles } from '@/compartido/utilidades/moneda';

const { validacion } = textos;

/** Duraciones que se ofrecen al crear un servicio, en minutos. */
export const DURACIONES = [15, 30, 45, 60, 75, 90, 120] as const;

const DIGITOS_PRECIO = 8;
const soloDigitos = (texto: string) => texto.replace(/\D/g, '').slice(0, DIGITOS_PRECIO);

/** Pone los puntos de miles mientras se escribe: "35000" -> "35.000". */
export function enmascararPrecio(texto: string): string {
  const digitos = soloDigitos(texto);
  return digitos === '' ? '' : conMiles(Number(digitos));
}

export const precioVisible = (precio: number) => conMiles(precio);

export const esquemaServicio = z.object({
  nombre: z.string().trim().min(2, validacion.requerido).max(60),
  descripcion: z.string().trim().max(200),
  precio: z
    .string()
    .transform((texto) => Number(soloDigitos(texto)))
    .pipe(z.number().positive(validacion.precio)),
  duracion: z.number().positive(validacion.duracion),
  imagen: z.string().nullable(),
  activo: z.boolean(),
});
