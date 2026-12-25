/** Respuesta paginada: misma forma en los mocks y en el contrato del backend. */
export interface Pagina<T> {
  datos: T[];
  pagina: number;
  porPagina: number;
  total: number;
}

export const POR_PAGINA = 20;
