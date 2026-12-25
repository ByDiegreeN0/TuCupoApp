/** Pesos colombianos sin decimales: 45000 -> "$ 45.000". */
export function formatoCOP(valor: number): string {
  return `$ ${String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}
