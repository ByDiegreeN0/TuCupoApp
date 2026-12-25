import type { Cliente } from '@/clientes/dominio/cliente';
import { combinarDiaHora, sumarDias, type ClaveDia } from '@/compartido/utilidades/fechas';

import type { RolSimulado } from '../roles';
import { crearAleatorio } from './aleatorio';

export interface Cuenta extends Cliente {
  rol: RolSimulado;
  clave: string;
}

export const CUENTAS_DE_PRUEBA = {
  admin: { correo: 'admin@demo.co', clave: 'Admin123' },
  cliente: { correo: 'cliente@demo.co', clave: 'Cliente123' },
};

const NOMBRES = [
  'Andrés Molina',
  'Laura Gómez',
  'Santiago Peña',
  'Camila Restrepo',
  'Julián Cárdenas',
  'Mateo Suárez',
  'Valentina Ortiz',
  'Felipe Navarro',
  'Óscar Benavides',
  'Daniela Quintero',
  'Sebastián Mejía',
  'Nicolás Arango',
  'Paula Cifuentes',
  'Ricardo Salcedo',
  'Tomás Echeverri',
  'Manuela Zapata',
  'Hernán Bautista',
  'Iván Castellanos',
  'Gabriel Londoño',
  'Mariana Duque',
  'Esteban Rojas',
  'Cristian Vargas',
  'Sara Montoya',
  'Álvaro Pineda',
];

const NOTAS = [
  '',
  '',
  'Prefiere tijera, no máquina.',
  'Alergia a productos con fragancia.',
  'Suele llegar 10 minutos antes.',
  '',
];

export function crearCuentas(hoy: ClaveDia): Cuenta[] {
  const azar = crearAleatorio(11);
  const clientes = NOMBRES.map((nombre, indice): Cuenta => {
    const esDemo = indice === 0;
    const usuario = nombre
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(' ', '.');
    const mes = String(azar.entero(1, 12)).padStart(2, '0');
    const dia = String(azar.entero(1, 28)).padStart(2, '0');
    return {
      id: `cliente-${indice + 1}`,
      rol: 'CLIENTE',
      nombre,
      correo: esDemo ? CUENTAS_DE_PRUEBA.cliente.correo : `${usuario}@correo.co`,
      clave: CUENTAS_DE_PRUEBA.cliente.clave,
      telefono: `30${azar.entero(0, 9)}${azar.entero(1000000, 9999999)}`,
      foto: null,
      fechaNacimiento: `${azar.entero(1968, 2006)}-${mes}-${dia}`,
      notas: azar.elegir(NOTAS),
      fechaRegistro: combinarDiaHora(sumarDias(hoy, -azar.entero(370, 700)), '10:00'),
    };
  });
  const admin: Cuenta = {
    id: 'admin-1',
    rol: 'ADMIN',
    nombre: 'Carolina Duarte',
    ...CUENTAS_DE_PRUEBA.admin,
    telefono: '3105550101',
    foto: null,
    fechaNacimiento: null,
    notas: '',
    fechaRegistro: combinarDiaHora(sumarDias(hoy, -720), '09:00'),
  };
  return [admin, ...clientes];
}
