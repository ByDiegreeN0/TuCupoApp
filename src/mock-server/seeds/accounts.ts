import type { Client } from '@/clients/domain/client';
import { combineDayAndTime, addDays, type DayKey } from '@/shared/utils/dates';

import type { MockRole } from '../roles';
import { createRandom } from './random';

export interface Account extends Client {
  role: MockRole;
  password: string;
}

export const TEST_ACCOUNTS = {
  admin: { email: 'admin@demo.co', password: 'Admin123' },
  client: { email: 'cliente@demo.co', password: 'Cliente123' },
};

const NAMES = [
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

const NOTES = [
  '',
  '',
  'Prefiere tijera, no máquina.',
  'Alergia a productos con fragancia.',
  'Suele llegar 10 minutos antes.',
  '',
];

export function createAccounts(today: DayKey): Account[] {
  const random = createRandom(11);
  const clients = NAMES.map((name, index): Account => {
    const isDemo = index === 0;
    const user = name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(' ', '.');
    const month = String(random.integer(1, 12)).padStart(2, '0');
    const day = String(random.integer(1, 28)).padStart(2, '0');
    return {
      id: `client-${index + 1}`,
      role: 'CLIENT',
      name,
      email: isDemo ? TEST_ACCOUNTS.client.email : `${user}@correo.co`,
      password: TEST_ACCOUNTS.client.password,
      phone: `30${random.integer(0, 9)}${random.integer(1000000, 9999999)}`,
      photo: null,
      birthDate: `${random.integer(1968, 2006)}-${month}-${day}`,
      notes: random.pick(NOTES),
      registeredAt: combineDayAndTime(addDays(today, -random.integer(370, 700)), '10:00'),
    };
  });
  const admin: Account = {
    id: 'admin-1',
    role: 'ADMIN',
    name: 'Carolina Duarte',
    ...TEST_ACCOUNTS.admin,
    phone: '3105550101',
    photo: null,
    birthDate: null,
    notes: '',
    registeredAt: combineDayAndTime(addDays(today, -720), '09:00'),
  };
  return [admin, ...clients];
}
