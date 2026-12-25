import { intervalosSeCruzan } from '@/citas/dominio/cruces';
import { estaDentroDelHorario } from '@/citas/dominio/horario';
import { ErrorApp } from '@/compartido/dominio/errores';
import { combinarDiaHora } from '@/compartido/utilidades/fechas';

import { crearServidor, CUENTAS_DE_PRUEBA } from './servidor';

// Lunes 28 de diciembre de 2026, 9:10 a. m. en Bogotá.
const ahora = new Date(combinarDiaHora('2026-12-28', '09:10'));
const nuevoServidor = () => crearServidor({ ahora: () => ahora, latencia: [0, 0] });

async function codigoDe(promesa: Promise<unknown>) {
  try {
    await promesa;
    return 'SIN_ERROR';
  } catch (error) {
    if (error instanceof ErrorApp) return error.codigo;
    throw error;
  }
}

async function preparar() {
  const servidor = nuevoServidor();
  const admin = (await servidor.auth.iniciarSesion(CUENTAS_DE_PRUEBA.admin)).token;
  const cliente = (await servidor.auth.iniciarSesion(CUENTAS_DE_PRUEBA.cliente)).token;
  const [servicio] = await servidor.servicios.listar(cliente, {});
  if (!servicio) throw new Error('La semilla no tiene servicios');
  /** Día laboral sin citas de la semilla. */
  const diaLibre = '2027-03-01';
  return { servidor, admin, cliente, servicio, diaLibre };
}

describe('autenticación', () => {
  it('devuelve usuario, roles y permisos', async () => {
    const respuesta = await nuevoServidor().auth.iniciarSesion(CUENTAS_DE_PRUEBA.admin);
    expect(respuesta.roles).toEqual(['ADMIN']);
    expect(respuesta.permissions).toContain('dashboard.read');
    expect(respuesta.token).toBeTruthy();
    expect(respuesta.user).not.toHaveProperty('clave');
  });

  it('no distingue mayúsculas en el correo y rechaza una clave equivocada', async () => {
    const { auth } = nuevoServidor();
    const { correo, clave } = CUENTAS_DE_PRUEBA.cliente;
    expect(await codigoDe(auth.iniciarSesion({ correo: correo.toUpperCase(), clave }))).toBe(
      'SIN_ERROR',
    );
    expect(await codigoDe(auth.iniciarSesion({ correo, clave: 'otra' }))).toBe(
      'CREDENCIALES_INVALIDAS',
    );
  });

  it('registra como CLIENTE y no repite correos', async () => {
    const { auth } = nuevoServidor();
    const datos = {
      nombre: 'Ana Ríos',
      correo: 'ana@correo.co',
      telefono: '3001234567',
      clave: 'secreta1',
    };
    expect((await auth.registrar(datos)).roles).toEqual(['CLIENTE']);
    expect(await codigoDe(auth.registrar(datos))).toBe('CORREO_EN_USO');
  });

  it('un token inventado o cerrado no sirve', async () => {
    const { servidor, cliente } = await preparar();
    expect(await codigoDe(servidor.auth.permisos('inventado'))).toBe('NO_AUTENTICADO');
    await servidor.auth.cerrarSesion(cliente);
    expect(await codigoDe(servidor.auth.permisos(cliente))).toBe('NO_AUTENTICADO');
  });
});

describe('permisos en el servidor', () => {
  it('un cliente no puede usar lo que es de administración', async () => {
    const { servidor, cliente, servicio } = await preparar();
    const rango = {
      desde: ahora.toISOString(),
      hasta: ahora.toISOString(),
      agrupacion: 'DIA' as const,
    };
    expect(await codigoDe(servidor.clientes.listar(cliente, {}))).toBe('SIN_PERMISO');
    expect(await codigoDe(servidor.dashboard.obtener(cliente, rango))).toBe('SIN_PERMISO');
    expect(await codigoDe(servidor.servicios.eliminar(cliente, servicio.id))).toBe('SIN_PERMISO');
  });

  it('un cliente solo ve y cancela sus propias citas', async () => {
    const { servidor, admin, cliente } = await preparar();
    const { user } = await servidor.auth.permisos(cliente);
    const propias = await servidor.citas.listar(cliente, {});
    expect(propias.datos.length).toBeGreaterThan(0);
    expect(propias.datos.every((cita) => cita.clienteId === user.id)).toBe(true);

    const todas = await servidor.citas.listar(admin, { estado: 'PENDIENTE' });
    const ajena = todas.datos.find((cita) => cita.clienteId !== user.id)!;
    expect(await codigoDe(servidor.citas.obtener(cliente, ajena.id))).toBe('NO_ENCONTRADO');
    expect(await codigoDe(servidor.citas.cancelar(cliente, ajena.id, ''))).toBe('NO_ENCONTRADO');
  });

  it('un cliente no puede completar ni editar, ni siquiera su cita', async () => {
    const { servidor, cliente } = await preparar();
    const [propia] = (await servidor.citas.listar(cliente, { vista: 'PROXIMAS' })).datos;
    expect(await codigoDe(servidor.citas.completar(cliente, propia!.id))).toBe('SIN_PERMISO');
    expect(await codigoDe(servidor.citas.editar(cliente, propia!.id, {}))).toBe('SIN_PERMISO');
  });
});

describe('citas', () => {
  it('reserva con la duración y el precio vigentes, y la hora deja de estar libre', async () => {
    const { servidor, cliente, servicio, diaLibre } = await preparar();
    const consulta = { dia: diaLibre, servicioId: servicio.id };
    const inicio = combinarDiaHora(diaLibre, '10:00');
    expect(await servidor.citas.disponibilidad(cliente, consulta)).toContain(inicio);

    const cita = await servidor.citas.crear(cliente, {
      servicioId: servicio.id,
      inicio,
      descripcion: 'Hola',
    });
    expect(cita).toMatchObject({
      estado: 'PENDIENTE',
      precio: servicio.precio,
      duracion: servicio.duracion,
    });
    expect(cita.historial[0]?.accion).toBe('CREADA');
    expect(await servidor.citas.disponibilidad(cliente, consulta)).not.toContain(inicio);
  });

  it('rechaza dos reservas cruzadas', async () => {
    const { servidor, cliente, servicio, diaLibre } = await preparar();
    const datos = {
      servicioId: servicio.id,
      inicio: combinarDiaHora(diaLibre, '10:00'),
      descripcion: '',
    };
    await servidor.citas.crear(cliente, datos);
    expect(await codigoDe(servidor.citas.crear(cliente, datos))).toBe('CONFLICTO_HORARIO');
  });

  it('conserva el precio de la reserva aunque suba el del servicio', async () => {
    const { servidor, admin, cliente, servicio, diaLibre } = await preparar();
    const inicio = combinarDiaHora(diaLibre, '10:00');
    const cita = await servidor.citas.crear(cliente, {
      servicioId: servicio.id,
      inicio,
      descripcion: '',
    });
    const { id, ...datos } = servicio;
    await servidor.servicios.actualizar(admin, id, { ...datos, precio: servicio.precio + 10_000 });
    expect((await servidor.citas.obtener(cliente, cita.id)).precio).toBe(servicio.precio);
  });

  it('al editar solo la descripción no vuelve a validar la hora', async () => {
    const { servidor, admin } = await preparar();
    const pendientes = await servidor.citas.listar(admin, { estado: 'PENDIENTE', orden: 'asc' });
    const pasada = pendientes.datos.find((cita) => new Date(cita.inicio) < ahora)!;
    const editada = await servidor.citas.editar(admin, pasada.id, { descripcion: 'Llegó tarde' });
    expect(editada.descripcion).toBe('Llegó tarde');
  });

  it('al mover una cita valida cruces con las demás', async () => {
    const { servidor, admin, cliente, servicio, diaLibre } = await preparar();
    const crear = (hora: string) =>
      servidor.citas.crear(cliente, {
        servicioId: servicio.id,
        inicio: combinarDiaHora(diaLibre, hora),
        descripcion: '',
      });
    await crear('10:00');
    const segunda = await crear('14:00');
    const mover = (hora: string) =>
      servidor.citas.editar(admin, segunda.id, { inicio: combinarDiaHora(diaLibre, hora) });
    expect(await codigoDe(mover('10:00'))).toBe('CONFLICTO_HORARIO');
    expect(await codigoDe(mover('15:00'))).toBe('SIN_ERROR');
  });

  it('separa próximas e histórico sin perder ninguna', async () => {
    const { servidor, cliente } = await preparar();
    const proximas = await servidor.citas.listar(cliente, { vista: 'PROXIMAS' });
    const historico = await servidor.citas.listar(cliente, { vista: 'HISTORICO' });
    const todas = await servidor.citas.listar(cliente, {});
    expect(proximas.datos.every((cita) => cita.estado === 'PENDIENTE')).toBe(true);
    expect(proximas.total + historico.total).toBe(todas.total);
  });
});

describe('servicios', () => {
  it('desactiva un servicio con citas y borra uno sin citas', async () => {
    const { servidor, admin, cliente, servicio } = await preparar();
    expect(await servidor.servicios.eliminar(admin, servicio.id)).toEqual({
      resultado: 'DESACTIVADO',
    });
    expect((await servidor.servicios.obtener(admin, servicio.id)).activo).toBe(false);
    const visibles = await servidor.servicios.listar(cliente, { incluirInactivos: true });
    expect(visibles.some(({ id }) => id === servicio.id)).toBe(false);

    const { id: _id, ...datos } = servicio;
    const nuevo = await servidor.servicios.crear(admin, { ...datos, nombre: 'Nuevo' });
    expect(await servidor.servicios.eliminar(admin, nuevo.id)).toEqual({ resultado: 'ELIMINADO' });
    expect(await codigoDe(servidor.servicios.obtener(admin, nuevo.id))).toBe('NO_ENCONTRADO');
  });

  it('no permite reservar un servicio inactivo', async () => {
    const { servidor, admin, cliente, servicio, diaLibre } = await preparar();
    await servidor.servicios.eliminar(admin, servicio.id);
    const inicio = combinarDiaHora(diaLibre, '10:00');
    const reserva = servidor.citas.crear(cliente, {
      servicioId: servicio.id,
      inicio,
      descripcion: '',
    });
    expect(await codigoDe(reserva)).toBe('SERVICIO_INACTIVO');
  });
});

describe('clientes y dashboard', () => {
  it('busca sin tildes y pagina', async () => {
    const { servidor, admin } = await preparar();
    const pagina = await servidor.clientes.listar(admin, {});
    expect(pagina.total).toBeGreaterThan(pagina.datos.length - 1);
    const [primero] = pagina.datos;
    const encontrados = await servidor.clientes.listar(admin, {
      busqueda: primero!.nombre.toUpperCase(),
    });
    expect(encontrados.datos.map(({ id }) => id)).toContain(primero!.id);
  });

  it('cuenta como visitas solo las citas completadas', async () => {
    const { servidor, admin, cliente } = await preparar();
    const { user } = await servidor.auth.permisos(cliente);
    const detalle = await servidor.clientes.obtener(admin, user.id);
    const completadas = await servidor.citas.listar(admin, {
      clienteId: user.id,
      estado: 'COMPLETADA',
    });
    expect(detalle.totalVisitas).toBe(completadas.total);
    expect(detalle.ultimaVisita).toBe(completadas.datos[0]?.inicio);
  });

  it('los totales cuadran entre sí, con la serie y con la lista', async () => {
    const { servidor, admin } = await preparar();
    const rango = {
      desde: combinarDiaHora('2026-12-01', '00:00'),
      hasta: combinarDiaHora('2027-01-01', '00:00'),
    };
    const { totales, serie } = await servidor.dashboard.obtener(admin, {
      ...rango,
      agrupacion: 'DIA',
    });
    const lista = await servidor.citas.listar(admin, rango);
    const enSerie = serie.reduce(
      (suma, p) => suma + p.completadas + p.pendientes + p.canceladas,
      0,
    );
    expect(totales.agendadas).toBe(totales.completadas + totales.pendientes + totales.canceladas);
    expect(totales.agendadas).toBe(lista.total);
    expect(totales.agendadas).toBe(enSerie);
  });
});

describe('red simulada', () => {
  it('falla con RED cuando se le pide y se recupera después', async () => {
    const { servidor, cliente } = await preparar();
    servidor.red.fallar = true;
    expect(await codigoDe(servidor.preguntas.listar(cliente))).toBe('RED');
    servidor.red.fallar = false;
    expect(await codigoDe(servidor.preguntas.listar(cliente))).toBe('SIN_ERROR');
  });

  it('entrega copias: modificar una respuesta no altera los datos', async () => {
    const { servidor, cliente } = await preparar();
    const [servicio] = await servidor.servicios.listar(cliente, {});
    servicio!.nombre = 'Alterado';
    expect((await servidor.servicios.obtener(cliente, servicio!.id)).nombre).not.toBe('Alterado');
  });
});

it('la semilla respeta el horario y no tiene cruces', async () => {
  const { servidor, admin } = await preparar();
  const horario = await servidor.citas.horario(admin);
  const citas = [];
  for (let pagina = 1; ; pagina += 1) {
    const respuesta = await servidor.citas.listar(admin, { pagina, orden: 'asc' });
    citas.push(...respuesta.datos);
    if (citas.length >= respuesta.total) break;
  }
  const activas = citas.filter(({ estado }) => estado !== 'CANCELADA');
  expect(activas.length).toBeGreaterThan(100);
  expect(citas.every((c) => estaDentroDelHorario(c.inicio, c.duracion, horario))).toBe(true);
  const cruces = activas.filter(
    (cita, i) => activas[i + 1] && intervalosSeCruzan(cita, activas[i + 1]!),
  );
  expect(cruces).toEqual([]);
});
