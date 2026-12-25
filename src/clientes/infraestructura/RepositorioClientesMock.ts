import { credenciales } from '@/compartido/infraestructura/credenciales';
import { servidor } from '@/servidor-simulado';

import type { FiltrosClientes, RepositorioClientes } from '../dominio/RepositorioClientes';

export class RepositorioClientesMock implements RepositorioClientes {
  listar = (filtros: FiltrosClientes) => servidor.clientes.listar(credenciales.token(), filtros);
  obtener = (id: string) => servidor.clientes.obtener(credenciales.token(), id);
}
