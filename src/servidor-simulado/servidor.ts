/**
 * Backend de mentira.
 *
 * Recibe el token en cada llamada, valida permisos y aplica las reglas del
 * negocio, igual que lo hará el backend real. Los datos viven en memoria: se
 * conservan mientras la app esté abierta y vuelven a la semilla al reiniciarla.
 * Con EXPO_PUBLIC_DATA_SOURCE=api no se ejecuta (ver docs/CONECTAR_BACKEND.md).
 */
import { tieneAlguno, tienePermiso, type Permiso } from '@/autenticacion/dominio/permisos';
import type {
  Credenciales,
  DatosRegistro,
  RespuestaAcceso,
  RespuestaPermisos,
} from '@/autenticacion/dominio/sesion';
import type { Cita, CitaConDetalle } from '@/citas/dominio/cita';
import { horasDisponibles, type HorarioAtencion } from '@/citas/dominio/horario';
import { cancelarCita, completarCita, editarCita, validarAgenda } from '@/citas/dominio/reglas';
import type {
  ConsultaDisponibilidad,
  FiltrosCitas,
  NuevaCita,
} from '@/citas/dominio/RepositorioCitas';
import type { Cliente, ClienteDetalle } from '@/clientes/dominio/cliente';
import type { FiltrosClientes } from '@/clientes/dominio/RepositorioClientes';
import { NEGOCIO } from '@/compartido/configuracion/negocio';
import { ErrorApp } from '@/compartido/dominio/errores';
import { POR_PAGINA, type Pagina } from '@/compartido/dominio/pagina';
import { claveDia, minutosDelDia, sumarMinutos } from '@/compartido/utilidades/fechas';
import { coincide } from '@/compartido/utilidades/texto';
import type { DatosPerfil, Perfil } from '@/cuenta/dominio/perfil';
import type {
  Agrupacion,
  ConsultaResumen,
  ConteoPorEstado,
  PuntoSerie,
  ResumenCitas,
} from '@/dashboard/dominio/resumen';
import type { FiltrosServicios } from '@/servicios/dominio/RepositorioServicios';
import type { DatosServicio, ResultadoEliminacion, Servicio } from '@/servicios/dominio/servicio';

import { responder, type AjustesRed } from './red';
import { PERMISOS_POR_ROL } from './roles';
import { crearCitas } from './semillas/citas';
import { crearCuentas, type Cuenta } from './semillas/cuentas';
import { PREGUNTAS } from './semillas/preguntas';
import { crearServicios } from './semillas/servicios';

export { CUENTAS_DE_PRUEBA } from './semillas/cuentas';

interface Opciones {
  ahora?: () => Date;
  latencia?: [number, number];
  tasaError?: number;
}

export type Token = string | null;

const CONTADOR = {
  COMPLETADA: 'completadas',
  PENDIENTE: 'pendientes',
  CANCELADA: 'canceladas',
} as const;

export function crearServidor(opciones: Opciones = {}) {
  const ahora = opciones.ahora ?? (() => new Date());
  const red: AjustesRed = {
    latencia: opciones.latencia ?? [250, 700],
    tasaError: opciones.tasaError ?? 0,
    fallar: false,
  };
  const horario: HorarioAtencion = NEGOCIO.horario;

  // ---------------------------------------------------------------- Datos
  const cuentas = crearCuentas(claveDia(ahora()));
  let servicios = crearServicios();
  let citas = crearCitas({ ahora: ahora(), horario, cuentas, servicios });
  let consecutivo = 0;
  const nuevoId = (tipo: string) => `${tipo}-n${(consecutivo += 1)}`;

  // ------------------------------------------------------------- Seguridad
  /** El token lleva el id de la cuenta para que la sesión sobreviva a un reinicio de la app. */
  const tokensCerrados = new Set<string>();

  function autenticar(token: Token): Cuenta {
    const id =
      token && !tokensCerrados.has(token) ? /^simulado\.(.+)\.\d+$/.exec(token)?.[1] : null;
    const cuenta = cuentas.find((candidata) => candidata.id === id);
    if (!cuenta) throw new ErrorApp('NO_AUTENTICADO');
    return cuenta;
  }

  /** Exige sesión y al menos uno de los permisos. */
  function autorizar(token: Token, ...permisos: Permiso[]): Cuenta {
    const cuenta = autenticar(token);
    if (!tieneAlguno(PERMISOS_POR_ROL[cuenta.rol], permisos)) throw new ErrorApp('SIN_PERMISO');
    return cuenta;
  }

  const puede = (cuenta: Cuenta, permiso: Permiso) =>
    tienePermiso(PERMISOS_POR_ROL[cuenta.rol], permiso);

  // ------------------------------------------------------------- Consultas
  function buscar<T extends { id: string }>(lista: T[], id: string): T {
    const encontrado = lista.find((elemento) => elemento.id === id);
    if (!encontrado) throw new ErrorApp('NO_ENCONTRADO');
    return encontrado;
  }

  function paginar<T>(lista: T[], pagina = 1): Pagina<T> {
    const desde = (pagina - 1) * POR_PAGINA;
    const datos = lista.slice(desde, desde + POR_PAGINA);
    return { datos, pagina, porPagina: POR_PAGINA, total: lista.length };
  }

  const describirAcceso = ({
    id,
    nombre,
    correo,
    telefono,
    foto,
    rol,
  }: Cuenta): RespuestaPermisos => ({
    user: { id, nombre, correo, telefono, foto },
    roles: [rol],
    permissions: PERMISOS_POR_ROL[rol],
  });

  const abrirSesion = (cuenta: Cuenta): RespuestaAcceso => ({
    token: `simulado.${cuenta.id}.${(consecutivo += 1)}${ahora().getTime()}`,
    ...describirAcceso(cuenta),
  });

  const comoCliente = ({ rol: _rol, clave: _clave, ...cliente }: Cuenta): Cliente => cliente;

  const comoPerfil = ({ id, nombre, correo, telefono, foto, fechaNacimiento }: Cuenta): Perfil => ({
    id,
    nombre,
    correo,
    telefono,
    foto,
    fechaNacimiento,
  });

  function conDetalle(cita: Cita): CitaConDetalle {
    const cliente = buscar(cuentas, cita.clienteId);
    const servicio = buscar(servicios, cita.servicioId);
    return {
      ...cita,
      cliente: {
        id: cliente.id,
        nombre: cliente.nombre,
        telefono: cliente.telefono,
        foto: cliente.foto,
      },
      servicio: { id: servicio.id, nombre: servicio.nombre, imagen: servicio.imagen },
    };
  }

  /** Quien no ve todas las citas recibe NO_ENCONTRADO: no se revela que la cita existe. */
  function citaVisible(cuenta: Cuenta, id: string): Cita {
    const cita = buscar(citas, id);
    if (!puede(cuenta, 'appointments.read') && cita.clienteId !== cuenta.id) {
      throw new ErrorApp('NO_ENCONTRADO');
    }
    return cita;
  }

  function guardarCita(cita: Cita): CitaConDetalle {
    citas = citas.map((actual) => (actual.id === cita.id ? cita : actual));
    return conDetalle(cita);
  }

  function servicioReservable(id: string): Servicio {
    const servicio = buscar(servicios, id);
    if (!servicio.activo) throw new ErrorApp('SERVICIO_INACTIVO');
    return servicio;
  }

  function filtrarCitas(cuenta: Cuenta, filtros: FiltrosCitas): Cita[] {
    const { estado, desde, hasta, vista, orden = 'desc' } = filtros;
    const clienteId = puede(cuenta, 'appointments.read') ? filtros.clienteId : cuenta.id;
    const instante = ahora().toISOString();
    const esProxima = (cita: Cita) =>
      cita.estado === 'PENDIENTE' && sumarMinutos(cita.inicio, cita.duracion) > instante;
    const signo = orden === 'asc' ? 1 : -1;
    return citas
      .filter(
        (cita) =>
          (!clienteId || cita.clienteId === clienteId) &&
          (!estado || cita.estado === estado) &&
          (!desde || cita.inicio >= desde) &&
          (!hasta || cita.inicio < hasta) &&
          (!vista || esProxima(cita) === (vista === 'PROXIMAS')),
      )
      .sort((a, b) => signo * a.inicio.localeCompare(b.inicio));
  }

  function posicionEnSerie(inicio: string, agrupacion: Agrupacion): number {
    if (agrupacion === 'HORA') return Math.floor(minutosDelDia(inicio) / 60);
    const [, mes, dia] = claveDia(inicio).split('-').map(Number);
    return (agrupacion === 'DIA' ? dia : mes) ?? 0;
  }

  // ------------------------------------------------------------- Endpoints
  const enviar = <T>(operacion: () => T) => responder(red, operacion);

  return {
    red,

    auth: {
      iniciarSesion: ({ correo, clave }: Credenciales) =>
        enviar(() => {
          const buscado = correo.trim().toLowerCase();
          const cuenta = cuentas.find((c) => c.correo === buscado && c.clave === clave);
          if (!cuenta) throw new ErrorApp('CREDENCIALES_INVALIDAS');
          return abrirSesion(cuenta);
        }),

      registrar: (datos: DatosRegistro) =>
        enviar(() => {
          const correo = datos.correo.trim().toLowerCase();
          if (cuentas.some((cuenta) => cuenta.correo === correo))
            throw new ErrorApp('CORREO_EN_USO');
          const cuenta: Cuenta = {
            id: nuevoId('cliente'),
            rol: 'CLIENTE',
            nombre: datos.nombre.trim(),
            correo,
            clave: datos.clave,
            telefono: datos.telefono.trim(),
            foto: null,
            fechaNacimiento: null,
            notas: '',
            fechaRegistro: ahora().toISOString(),
          };
          cuentas.push(cuenta);
          return abrirSesion(cuenta);
        }),

      permisos: (token: Token) => enviar(() => describirAcceso(autenticar(token))),

      cerrarSesion: (token: Token) =>
        enviar(() => {
          if (token) tokensCerrados.add(token);
        }),
    },

    servicios: {
      listar: (token: Token, { incluirInactivos = false }: FiltrosServicios) =>
        enviar(() => {
          const cuenta = autorizar(token, 'services.read');
          const verTodos = incluirInactivos && puede(cuenta, 'services.write');
          return servicios.filter(({ activo }) => activo || verTodos);
        }),

      obtener: (token: Token, id: string) =>
        enviar(() => {
          const cuenta = autorizar(token, 'services.read');
          const servicio = buscar(servicios, id);
          if (!servicio.activo && !puede(cuenta, 'services.write'))
            throw new ErrorApp('NO_ENCONTRADO');
          return servicio;
        }),

      crear: (token: Token, datos: DatosServicio) =>
        enviar(() => {
          autorizar(token, 'services.write');
          const servicio: Servicio = { ...datos, id: nuevoId('servicio') };
          servicios = [servicio, ...servicios];
          return servicio;
        }),

      actualizar: (token: Token, id: string, datos: DatosServicio) =>
        enviar(() => {
          autorizar(token, 'services.write');
          const servicio: Servicio = { ...buscar(servicios, id), ...datos, id };
          servicios = servicios.map((actual) => (actual.id === id ? servicio : actual));
          return servicio;
        }),

      eliminar: (token: Token, id: string) =>
        enviar((): { resultado: ResultadoEliminacion } => {
          autorizar(token, 'services.write');
          buscar(servicios, id);
          if (citas.some(({ servicioId }) => servicioId === id)) {
            servicios = servicios.map((s) => (s.id === id ? { ...s, activo: false } : s));
            return { resultado: 'DESACTIVADO' };
          }
          servicios = servicios.filter((servicio) => servicio.id !== id);
          return { resultado: 'ELIMINADO' };
        }),
    },

    citas: {
      listar: (token: Token, filtros: FiltrosCitas) =>
        enviar(() => {
          const cuenta = autorizar(token, 'appointments.read', 'appointments.own.read');
          const pagina = paginar(filtrarCitas(cuenta, filtros), filtros.pagina);
          return { ...pagina, datos: pagina.datos.map(conDetalle) };
        }),

      obtener: (token: Token, id: string) =>
        enviar(() => {
          const cuenta = autorizar(token, 'appointments.read', 'appointments.own.read');
          return conDetalle(citaVisible(cuenta, id));
        }),

      crear: (token: Token, { servicioId, inicio, descripcion }: NuevaCita) =>
        enviar(() => {
          const cuenta = autorizar(token, 'appointments.own.create');
          const { duracion, precio } = servicioReservable(servicioId);
          validarAgenda({ inicio, duracion }, { citas, horario, ahora: ahora() });
          const fecha = ahora().toISOString();
          const cita: Cita = {
            id: nuevoId('cita'),
            clienteId: cuenta.id,
            servicioId,
            inicio,
            duracion,
            precio,
            estado: 'PENDIENTE',
            descripcion: descripcion.trim(),
            motivoCancelacion: null,
            creada: fecha,
            actualizada: fecha,
            historial: [{ fecha, accion: 'CREADA', autor: cuenta.nombre, detalle: null }],
          };
          citas = [...citas, cita];
          return conDetalle(cita);
        }),

      editar: (token: Token, id: string, cambios: Partial<NuevaCita>) =>
        enviar(() => {
          const { nombre: autor } = autorizar(token, 'appointments.write');
          const cita = buscar(citas, id);
          const cambiaServicio =
            cambios.servicioId !== undefined && cambios.servicioId !== cita.servicioId;
          const servicio = cambiaServicio ? servicioReservable(cambios.servicioId!) : null;
          const completos = servicio
            ? { ...cambios, duracion: servicio.duracion, precio: servicio.precio }
            : cambios;
          const editada = editarCita(cita, completos, { autor, ahora: ahora() });
          const cambiaAgenda = editada.inicio !== cita.inicio || editada.duracion !== cita.duracion;
          if (cambiaAgenda) validarAgenda(editada, { citas, horario, ahora: ahora() });
          return guardarCita(editada);
        }),

      completar: (token: Token, id: string) =>
        enviar(() => {
          const { nombre: autor } = autorizar(token, 'appointments.write');
          return guardarCita(completarCita(buscar(citas, id), { autor, ahora: ahora() }));
        }),

      cancelar: (token: Token, id: string, motivo: string) =>
        enviar(() => {
          const cuenta = autorizar(token, 'appointments.write', 'appointments.own.cancel');
          const contexto = { autor: cuenta.nombre, ahora: ahora(), motivo };
          return guardarCita(cancelarCita(citaVisible(cuenta, id), contexto));
        }),

      horario: (token: Token) =>
        enviar(() => {
          autenticar(token);
          return horario;
        }),

      disponibilidad: (token: Token, { dia, servicioId, excluirCitaId }: ConsultaDisponibilidad) =>
        enviar(() => {
          autorizar(token, 'appointments.own.create', 'appointments.write');
          return horasDisponibles({
            dia,
            duracion: buscar(servicios, servicioId).duracion,
            horario,
            citas,
            ahora: ahora(),
            excluirId: excluirCitaId,
          });
        }),
    },

    clientes: {
      listar: (token: Token, { busqueda = '', pagina }: FiltrosClientes) =>
        enviar(() => {
          autorizar(token, 'clients.read');
          const encontrados = cuentas
            .filter(({ rol }) => rol === 'CLIENTE')
            .filter((c) => coincide(`${c.nombre} ${c.correo} ${c.telefono}`, busqueda))
            .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
            .map(comoCliente);
          return paginar(encontrados, pagina);
        }),

      obtener: (token: Token, id: string) =>
        enviar((): ClienteDetalle => {
          autorizar(token, 'clients.read');
          const cuenta = buscar(cuentas, id);
          if (cuenta.rol !== 'CLIENTE') throw new ErrorApp('NO_ENCONTRADO');
          const visitas = citas
            .filter((cita) => cita.clienteId === id && cita.estado === 'COMPLETADA')
            .map(({ inicio }) => inicio)
            .sort();
          return {
            ...comoCliente(cuenta),
            totalVisitas: visitas.length,
            ultimaVisita: visitas.at(-1) ?? null,
          };
        }),
    },

    dashboard: {
      obtener: (token: Token, { desde, hasta, agrupacion }: ConsultaResumen) =>
        enviar((): ResumenCitas => {
          const cuenta = autorizar(token, 'dashboard.read');
          const enPeriodo = filtrarCitas(cuenta, { desde, hasta });
          const totales: ConteoPorEstado = { completadas: 0, pendientes: 0, canceladas: 0 };
          const puntos = new Map<number, PuntoSerie>();
          for (const cita of enPeriodo) {
            const posicion = posicionEnSerie(cita.inicio, agrupacion);
            const punto = puntos.get(posicion) ?? {
              posicion,
              completadas: 0,
              pendientes: 0,
              canceladas: 0,
            };
            punto[CONTADOR[cita.estado]] += 1;
            totales[CONTADOR[cita.estado]] += 1;
            puntos.set(posicion, punto);
          }
          const serie = [...puntos.values()].sort((a, b) => a.posicion - b.posicion);
          return { totales: { agendadas: enPeriodo.length, ...totales }, serie };
        }),
    },

    cuenta: {
      obtener: (token: Token) => enviar(() => comoPerfil(autorizar(token, 'account.read'))),

      actualizar: (token: Token, datos: DatosPerfil) =>
        enviar(() => {
          const cuenta = autorizar(token, 'account.write');
          const { nombre, telefono, foto, fechaNacimiento } = datos;
          Object.assign(cuenta, { nombre, telefono, foto, fechaNacimiento });
          return comoPerfil(cuenta);
        }),
    },

    preguntas: {
      listar: (token: Token) =>
        enviar(() => {
          autorizar(token, 'faq.read');
          return PREGUNTAS;
        }),
    },

    imagenes: {
      /** Sin almacenamiento real: la "dirección" es la misma del archivo local. */
      subir: (token: Token, uriLocal: string) =>
        enviar(() => {
          autorizar(token, 'services.write', 'account.write');
          return uriLocal;
        }),
    },
  };
}

export type Servidor = ReturnType<typeof crearServidor>;
