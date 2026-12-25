/** Puntos de miles, como se escribe en Colombia: 45000 -> "45.000". */
export function conMiles(valor: number): string {
  return String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Pesos colombianos sin decimales: 45000 -> "$ 45.000". */
export function formatoCOP(valor: number): string {
  return `$ ${conMiles(valor)}`;
}
