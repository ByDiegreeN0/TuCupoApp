/**
 * Fechas del negocio.
 *
 * - Un INSTANTE se guarda como ISO 8601 en UTC: "2026-12-25T20:30:00.000Z".
 * - Un DÍA se representa con su clave local: "2026-12-25".
 *
 * Colombia no tiene horario de verano, por eso basta un desfase fijo. Si el
 * negocio se muda a una zona con cambio de hora, este es el único archivo que
 * hay que reemplazar.
 */
const DESFASE_MINUTOS = -5 * 60;
const MS_MINUTO = 60_000;
const MS_DIA = 24 * 60 * MS_MINUTO;

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] as const;
const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

/** Clave de día local: "AAAA-MM-DD". */
export type ClaveDia = string;

/** Fecha cuyos campos UTC contienen la hora local del negocio. */
function comoLocal(instante: string | Date): Date {
  return new Date(new Date(instante).getTime() + DESFASE_MINUTOS * MS_MINUTO);
}

function partes(dia: ClaveDia) {
  const [anio = 0, mes = 1, numero = 1] = dia.split('-').map(Number);
  return { anio, mes, numero };
}

const dosDigitos = (valor: number) => String(valor).padStart(2, '0');
const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

export function claveDia(instante: string | Date): ClaveDia {
  return comoLocal(instante).toISOString().slice(0, 10);
}

export function combinarDiaHora(dia: ClaveDia, hora: string): string {
  const [horas = 0, minutos = 0] = hora.split(':').map(Number);
  const { anio, mes, numero } = partes(dia);
  const utc = Date.UTC(anio, mes - 1, numero, horas, minutos) - DESFASE_MINUTOS * MS_MINUTO;
  return new Date(utc).toISOString();
}

export function minutosDelDia(instante: string | Date): number {
  const local = comoLocal(instante);
  return local.getUTCHours() * 60 + local.getUTCMinutes();
}

export function aMinutos(hora: string): number {
  const [horas = 0, minutos = 0] = hora.split(':').map(Number);
  return horas * 60 + minutos;
}

export function aHora(minutos: number): string {
  return `${dosDigitos(Math.floor(minutos / 60))}:${dosDigitos(minutos % 60)}`;
}

export function diaSemana(dia: ClaveDia): number {
  const { anio, mes, numero } = partes(dia);
  return new Date(Date.UTC(anio, mes - 1, numero)).getUTCDay();
}

export function sumarDias(dia: ClaveDia, cantidad: number): ClaveDia {
  const { anio, mes, numero } = partes(dia);
  return new Date(Date.UTC(anio, mes - 1, numero) + cantidad * MS_DIA).toISOString().slice(0, 10);
}

/** Primer día del mes que queda a `meses` de distancia. */
export function primerDiaDelMes(dia: ClaveDia, meses = 0): ClaveDia {
  const { anio, mes } = partes(dia);
  return new Date(Date.UTC(anio, mes - 1 + meses, 1)).toISOString().slice(0, 10);
}

export function sumarMinutos(instante: string, minutos: number): string {
  return new Date(new Date(instante).getTime() + minutos * MS_MINUTO).toISOString();
}

export function formatoHora(instante: string | Date): string {
  const minutos = minutosDelDia(instante);
  const hora24 = Math.floor(minutos / 60);
  const hora12 = hora24 % 12 === 0 ? 12 : hora24 % 12;
  return `${hora12}:${dosDigitos(minutos % 60)} ${hora24 < 12 ? 'a. m.' : 'p. m.'}`;
}

/** "3:30 p. m." separado para mostrar la hora en grande y el periodo en pequeño. */
export function partesHora(instante: string | Date): { hora: string; periodo: string } {
  const [hora = '', ...resto] = formatoHora(instante).split(' ');
  return { hora, periodo: resto.join(' ') };
}

/** "Sábado 5 de diciembre". */
export function formatoDiaLargo(dia: ClaveDia): string {
  const { mes, numero } = partes(dia);
  return mayuscula(`${DIAS[diaSemana(dia)]} ${numero} de ${MESES[mes - 1]}`);
}

export function formatoDiaCorto(dia: ClaveDia): string {
  const { mes, numero } = partes(dia);
  return `${DIAS[diaSemana(dia)]?.slice(0, 3)} ${numero} ${MESES[mes - 1]?.slice(0, 3)}`;
}

export function formatoMes(dia: ClaveDia): string {
  const { anio, mes } = partes(dia);
  return mayuscula(`${MESES[mes - 1]} de ${anio}`);
}

export function nombreMesCorto(indice: number): string {
  return MESES[indice]?.slice(0, 3) ?? '';
}

export function formatoFecha(dia: ClaveDia): string {
  const { anio, mes, numero } = partes(dia);
  return `${numero} de ${MESES[mes - 1]} de ${anio}`;
}

export function formatoDiaRelativo(dia: ClaveDia, ahora: Date): string {
  const hoy = claveDia(ahora);
  if (dia === hoy) return 'Hoy';
  if (dia === sumarDias(hoy, 1)) return 'Mañana';
  if (dia === sumarDias(hoy, -1)) return 'Ayer';
  const mismoAnio = partes(dia).anio === partes(hoy).anio;
  return formatoDiaLargo(dia) + (mismoAnio ? '' : ` de ${partes(dia).anio}`);
}

export function formatoDuracion(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return `${resto} min`;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}
