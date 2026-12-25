export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Búsqueda sin tildes ni mayúsculas: deben aparecer todas las palabras. */
export function coincide(texto: string, busqueda: string): boolean {
  const base = normalizar(texto);
  return normalizar(busqueda)
    .split(/\s+/)
    .every((palabra) => base.includes(palabra));
}

export function iniciales(nombre: string): string {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0).toUpperCase())
    .join('');
}
