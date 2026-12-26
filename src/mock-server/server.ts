/**
 * Fake backend.
 *
 * Receives the token on every call, validates permissions and applies the business
 * rules, just as the real backend will. Data lives in memory: it is kept while
 * the app is open and goes back to the seed on restart.
 * With EXPO_PUBLIC_DATA_SOURCE=api it does not run (see docs/CONNECT_BACKEND.md).
 */
import { hasAnyPermission, hasPermission, type Permission } from '@/auth/domain/permissions';
import type {
  Credentials,
  SignUpData,
  AuthResponse,
  PermissionsResponse,
} from '@/auth/domain/session';
import type { Appointment, AppointmentWithDetails } from '@/appointments/domain/appointment';
import { availableTimes, type BusinessHours } from '@/appointments/domain/businessHours';
import {
  cancelAppointment,
  completeAppointment,
  editAppointment,
  validateSchedule,
} from '@/appointments/domain/rules';
import type {
  AvailabilityQuery,
  AppointmentFilters,
  NewAppointment,
} from '@/appointments/domain/AppointmentRepository';
import type { Client, ClientDetails } from '@/clients/domain/client';
import type { ClientFilters } from '@/clients/domain/ClientRepository';
import { BUSINESS } from '@/shared/config/business';
import { AppError } from '@/shared/domain/errors';
import { PAGE_SIZE, type Page } from '@/shared/domain/page';
import { toDayKey, minutesOfDay, addMinutes } from '@/shared/utils/dates';
import { matches } from '@/shared/utils/text';
import type { ProfileData, Profile } from '@/account/domain/profile';
import type {
  Grouping,
  SummaryQuery,
  StatusCounts,
  SeriesPoint,
  AppointmentsSummary,
} from '@/dashboard/domain/summary';
import type { ServiceFilters } from '@/services/domain/ServiceRepository';
import type { ServiceData, RemovalResult, Service } from '@/services/domain/service';

import { respond, type NetworkSettings } from './network';
import { PERMISSIONS_BY_ROLE } from './roles';
import { createAppointments } from './seeds/appointments';
import { createAccounts, type Account } from './seeds/accounts';
import { FAQ_ITEMS } from './seeds/faq';
import { createServices } from './seeds/services';

export { TEST_ACCOUNTS } from './seeds/accounts';

interface Options {
  now?: () => Date;
  latency?: [number, number];
  errorRate?: number;
}

export type Token = string | null;

const COUNTER = {
  COMPLETED: 'completed',
  PENDING: 'pending',
  CANCELED: 'canceled',
} as const;

export function createMockServer(options: Options = {}) {
  const now = options.now ?? (() => new Date());
  const network: NetworkSettings = {
    latency: options.latency ?? [250, 700],
    errorRate: options.errorRate ?? 0,
    failing: false,
  };
  const businessHours: BusinessHours = BUSINESS.businessHours;

  // ----------------------------------------------------------------- Data
  const accounts = createAccounts(toDayKey(now()));
  let services = createServices();
  let appointments = createAppointments({ now: now(), businessHours, accounts, services });
  let sequence = 0;
  const newId = (type: string) => `${type}-n${(sequence += 1)}`;

  // ------------------------------------------------------------- Security
  /** The token carries the account id so the session survives an app restart. */
  const closedTokens = new Set<string>();

  function authenticate(token: Token): Account {
    const id = token && !closedTokens.has(token) ? /^mock\.(.+)\.\d+$/.exec(token)?.[1] : null;
    const account = accounts.find((candidate) => candidate.id === id);
    if (!account) throw new AppError('UNAUTHENTICATED');
    return account;
  }

  /** Requires a session and at least one of the permissions. */
  function authorize(token: Token, ...permissions: Permission[]): Account {
    const account = authenticate(token);
    if (!hasAnyPermission(PERMISSIONS_BY_ROLE[account.role], permissions))
      throw new AppError('FORBIDDEN');
    return account;
  }

  const can = (account: Account, permission: Permission) =>
    hasPermission(PERMISSIONS_BY_ROLE[account.role], permission);

  // -------------------------------------------------------------- Queries
  function findById<T extends { id: string }>(list: T[], id: string): T {
    const found = list.find((item) => item.id === id);
    if (!found) throw new AppError('NOT_FOUND');
    return found;
  }

  function paginate<T>(list: T[], page = 1): Page<T> {
    const from = (page - 1) * PAGE_SIZE;
    const items = list.slice(from, from + PAGE_SIZE);
    return { items, page, pageSize: PAGE_SIZE, total: list.length };
  }

  const describeAccess = ({
    id,
    name,
    email,
    phone,
    photo,
    role,
  }: Account): PermissionsResponse => ({
    user: { id, name, email, phone, photo },
    roles: [role],
    permissions: PERMISSIONS_BY_ROLE[role],
  });

  const openSession = (account: Account): AuthResponse => ({
    token: `mock.${account.id}.${(sequence += 1)}${now().getTime()}`,
    ...describeAccess(account),
  });

  const asClient = ({ role: _role, password: _password, ...client }: Account): Client => client;

  const toProfile = ({ id, name, email, phone, photo, birthDate }: Account): Profile => ({
    id,
    name,
    email,
    phone,
    photo,
    birthDate,
  });

  function withDetails(appointment: Appointment): AppointmentWithDetails {
    const client = findById(accounts, appointment.clientId);
    const service = findById(services, appointment.serviceId);
    return {
      ...appointment,
      client: {
        id: client.id,
        name: client.name,
        phone: client.phone,
        photo: client.photo,
      },
      service: { id: service.id, name: service.name, image: service.image },
    };
  }

  /** Whoever cannot see every appointment gets NOT_FOUND: its existence is not revealed. */
  function visibleAppointment(account: Account, id: string): Appointment {
    const appointment = findById(appointments, id);
    if (!can(account, 'appointments.read') && appointment.clientId !== account.id) {
      throw new AppError('NOT_FOUND');
    }
    return appointment;
  }

  function saveAppointment(appointment: Appointment): AppointmentWithDetails {
    appointments = appointments.map((current) =>
      current.id === appointment.id ? appointment : current,
    );
    return withDetails(appointment);
  }

  function bookableService(id: string): Service {
    const service = findById(services, id);
    if (!service.active) throw new AppError('SERVICE_INACTIVE');
    return service;
  }

  function filterAppointments(account: Account, filters: AppointmentFilters): Appointment[] {
    const { status, from, to, view, order = 'desc' } = filters;
    const clientId = can(account, 'appointments.read') ? filters.clientId : account.id;
    const instant = now().toISOString();
    const isUpcoming = (appointment: Appointment) =>
      appointment.status === 'PENDING' &&
      addMinutes(appointment.start, appointment.duration) > instant;
    const sign = order === 'asc' ? 1 : -1;
    return appointments
      .filter(
        (appointment) =>
          (!clientId || appointment.clientId === clientId) &&
          (!status || appointment.status === status) &&
          (!from || appointment.start >= from) &&
          (!to || appointment.start < to) &&
          (!view || isUpcoming(appointment) === (view === 'UPCOMING')),
      )
      .sort((a, b) => sign * a.start.localeCompare(b.start));
  }

  function positionInSeries(start: string, grouping: Grouping): number {
    if (grouping === 'HOUR') return Math.floor(minutesOfDay(start) / 60);
    const [, month, day] = toDayKey(start).split('-').map(Number);
    return (grouping === 'DAY' ? day : month) ?? 0;
  }

  // ------------------------------------------------------------- Endpoints
  const send = <T>(operation: () => T) => respond(network, operation);

  return {
    network,

    auth: {
      signIn: ({ email, password }: Credentials) =>
        send(() => {
          const wanted = email.trim().toLowerCase();
          const account = accounts.find((c) => c.email === wanted && c.password === password);
          if (!account) throw new AppError('INVALID_CREDENTIALS');
          return openSession(account);
        }),

      signUp: (data: SignUpData) =>
        send(() => {
          const email = data.email.trim().toLowerCase();
          if (accounts.some((account) => account.email === email))
            throw new AppError('EMAIL_IN_USE');
          const account: Account = {
            id: newId('client'),
            role: 'CLIENT',
            name: data.name.trim(),
            email,
            password: data.password,
            phone: data.phone.trim(),
            photo: null,
            birthDate: null,
            notes: '',
            registeredAt: now().toISOString(),
          };
          accounts.push(account);
          return openSession(account);
        }),

      permissions: (token: Token) => send(() => describeAccess(authenticate(token))),

      signOut: (token: Token) =>
        send(() => {
          if (token) closedTokens.add(token);
        }),
    },

    services: {
      list: (token: Token, { includeInactive = false }: ServiceFilters) =>
        send(() => {
          const account = authorize(token, 'services.read');
          const viewAll = includeInactive && can(account, 'services.write');
          return services.filter(({ active }) => active || viewAll);
        }),

      get: (token: Token, id: string) =>
        send(() => {
          const account = authorize(token, 'services.read');
          const service = findById(services, id);
          if (!service.active && !can(account, 'services.write')) throw new AppError('NOT_FOUND');
          return service;
        }),

      create: (token: Token, data: ServiceData) =>
        send(() => {
          authorize(token, 'services.write');
          const service: Service = { ...data, id: newId('service') };
          services = [service, ...services];
          return service;
        }),

      update: (token: Token, id: string, data: ServiceData) =>
        send(() => {
          authorize(token, 'services.write');
          const service: Service = { ...findById(services, id), ...data, id };
          services = services.map((current) => (current.id === id ? service : current));
          return service;
        }),

      remove: (token: Token, id: string) =>
        send((): { result: RemovalResult } => {
          authorize(token, 'services.write');
          findById(services, id);
          if (appointments.some(({ serviceId }) => serviceId === id)) {
            services = services.map((s) => (s.id === id ? { ...s, active: false } : s));
            return { result: 'DEACTIVATED' };
          }
          services = services.filter((service) => service.id !== id);
          return { result: 'DELETED' };
        }),
    },

    appointments: {
      list: (token: Token, filters: AppointmentFilters) =>
        send(() => {
          const account = authorize(token, 'appointments.read', 'appointments.own.read');
          const page = paginate(filterAppointments(account, filters), filters.page);
          return { ...page, items: page.items.map(withDetails) };
        }),

      get: (token: Token, id: string) =>
        send(() => {
          const account = authorize(token, 'appointments.read', 'appointments.own.read');
          return withDetails(visibleAppointment(account, id));
        }),

      create: (token: Token, { serviceId, start, description }: NewAppointment) =>
        send(() => {
          const account = authorize(token, 'appointments.own.create');
          // The first answer may have been lost on the way: asking again is not a conflict.
          const repeated = appointments.find(
            (appointment) =>
              appointment.clientId === account.id &&
              appointment.serviceId === serviceId &&
              appointment.start === start &&
              appointment.status === 'PENDING',
          );
          if (repeated) return withDetails(repeated);
          const { duration, price } = bookableService(serviceId);
          validateSchedule({ start, duration }, { appointments, businessHours, now: now() });
          const date = now().toISOString();
          const appointment: Appointment = {
            id: newId('appointment'),
            clientId: account.id,
            serviceId,
            start,
            duration,
            price,
            status: 'PENDING',
            description: description.trim(),
            cancellationReason: null,
            createdAt: date,
            updatedAt: date,
            history: [{ date, action: 'CREATED', author: account.name, detail: null }],
          };
          appointments = [...appointments, appointment];
          return withDetails(appointment);
        }),

      edit: (token: Token, id: string, changes: Partial<NewAppointment>) =>
        send(() => {
          const { name: author } = authorize(token, 'appointments.write');
          const appointment = findById(appointments, id);
          const changesService =
            changes.serviceId !== undefined && changes.serviceId !== appointment.serviceId;
          const service = changesService ? bookableService(changes.serviceId!) : null;
          const complete = service
            ? { ...changes, duration: service.duration, price: service.price }
            : changes;
          const edited = editAppointment(appointment, complete, { author, now: now() });
          const changesSchedule =
            edited.start !== appointment.start || edited.duration !== appointment.duration;
          if (changesSchedule)
            validateSchedule(edited, { appointments, businessHours, now: now() });
          return saveAppointment(edited);
        }),

      complete: (token: Token, id: string) =>
        send(() => {
          const { name: author } = authorize(token, 'appointments.write');
          return saveAppointment(
            completeAppointment(findById(appointments, id), { author, now: now() }),
          );
        }),

      cancel: (token: Token, id: string, reason: string) =>
        send(() => {
          const account = authorize(token, 'appointments.write', 'appointments.own.cancel');
          const context = { author: account.name, now: now(), reason };
          return saveAppointment(cancelAppointment(visibleAppointment(account, id), context));
        }),

      businessHours: (token: Token) =>
        send(() => {
          authenticate(token);
          return businessHours;
        }),

      availability: (token: Token, { day, serviceId, excludeAppointmentId }: AvailabilityQuery) =>
        send(() => {
          const account = authorize(token, 'appointments.own.create', 'appointments.write');
          const service = findById(services, serviceId);
          const edited = excludeAppointmentId && visibleAppointment(account, excludeAppointmentId);
          // An appointment keeps its own duration until it changes service.
          const keepsService = edited && edited.serviceId === serviceId;
          if (!keepsService && !service.active) throw new AppError('SERVICE_INACTIVE');
          const { duration } = keepsService ? edited : service;
          return availableTimes({
            day,
            duration,
            businessHours,
            appointments,
            now: now(),
            excludeId: excludeAppointmentId,
          });
        }),
    },

    clients: {
      list: (token: Token, { search = '', page }: ClientFilters) =>
        send(() => {
          authorize(token, 'clients.read');
          const found = accounts
            .filter(({ role }) => role === 'CLIENT')
            .filter((c) => matches(`${c.name} ${c.email} ${c.phone}`, search))
            .sort((a, b) => a.name.localeCompare(b.name, 'es'))
            .map(asClient);
          return paginate(found, page);
        }),

      get: (token: Token, id: string) =>
        send((): ClientDetails => {
          authorize(token, 'clients.read');
          const account = findById(accounts, id);
          if (account.role !== 'CLIENT') throw new AppError('NOT_FOUND');
          // One can be completed ahead of time: it becomes a visit when its hour comes.
          const instant = now().toISOString();
          const visits = appointments
            .filter(
              ({ clientId, status, start }) =>
                clientId === id && status === 'COMPLETED' && start <= instant,
            )
            .map(({ start }) => start)
            .sort();
          return {
            ...asClient(account),
            totalVisits: visits.length,
            lastVisit: visits.at(-1) ?? null,
          };
        }),
    },

    dashboard: {
      get: (token: Token, { from, to, grouping }: SummaryQuery) =>
        send((): AppointmentsSummary => {
          const account = authorize(token, 'dashboard.read');
          const inPeriod = filterAppointments(account, { from, to });
          const totals: StatusCounts = { completed: 0, pending: 0, canceled: 0 };
          const points = new Map<number, SeriesPoint>();
          for (const appointment of inPeriod) {
            const position = positionInSeries(appointment.start, grouping);
            const point = points.get(position) ?? {
              position,
              completed: 0,
              pending: 0,
              canceled: 0,
            };
            point[COUNTER[appointment.status]] += 1;
            totals[COUNTER[appointment.status]] += 1;
            points.set(position, point);
          }
          const series = [...points.values()].sort((a, b) => a.position - b.position);
          return { totals: { booked: inPeriod.length, ...totals }, series };
        }),
    },

    account: {
      get: (token: Token) => send(() => toProfile(authorize(token, 'account.read'))),

      update: (token: Token, data: ProfileData) =>
        send(() => {
          const account = authorize(token, 'account.write');
          const { name, phone, photo, birthDate } = data;
          Object.assign(account, { name, phone, photo, birthDate });
          return toProfile(account);
        }),
    },

    faq: {
      list: (token: Token) =>
        send(() => {
          authorize(token, 'faq.read');
          return FAQ_ITEMS;
        }),
    },

    images: {
      /** No real storage: the "address" is the local file's own. */
      upload: (token: Token, localUri: string) =>
        send(() => {
          authorize(token, 'services.write', 'account.write');
          return localUri;
        }),
    },
  };
}

export type MockServer = ReturnType<typeof createMockServer>;
