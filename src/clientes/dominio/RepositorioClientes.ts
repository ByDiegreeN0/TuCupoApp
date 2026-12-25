import type { Pagina } from '@/compartido/dominio/pagina';

import type { Cliente, ClienteDetalle } from './cliente';

export interface FiltrosClientes {
  busqueda?: string;
  pagina?: number;
}

/** Solo lectura: administración consulta clientes, no los modifica. */
export interface RepositorioClientes {
  listar(filtros: FiltrosClientes): Promise<Pagina<Cliente>>;
  obtener(id: string): Promise<ClienteDetalle>;
}
