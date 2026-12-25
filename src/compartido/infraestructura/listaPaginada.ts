import type { InfiniteData } from '@tanstack/react-query';

import type { Pagina } from '@/compartido/dominio/pagina';

/** Opciones comunes de useInfiniteQuery para cualquier respuesta `Pagina<T>`. */
export const opcionesPaginadas = {
  initialPageParam: 1,
  getNextPageParam: ({ pagina, porPagina, total }: Pagina<unknown>) =>
    pagina * porPagina < total ? pagina + 1 : undefined,
};

export function unirPaginas<T>({ pages }: InfiniteData<Pagina<T>, unknown>) {
  return { elementos: pages.flatMap(({ datos }) => datos), total: pages[0]?.total ?? 0 };
}
