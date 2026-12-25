import type { CambioCita, Cita, EstadoCita } from '@/citas/dominio/cita';
import { abreEseDia, type HorarioAtencion } from '@/citas/dominio/horario';
import {
  aHora,
  aMinutos,
  claveDia,
  combinarDiaHora,
  sumarDias,
  sumarMinutos,
} from '@/compartido/utilidades/fechas';
import type { Servicio } from '@/servicios/dominio/servicio';

import { crearAleatorio } from './aleatorio';
import type { Cuenta } from './cuentas';

const DIAS_ATRAS = 365;
const DIAS_ADELANTE = 21;
const DESCRIPCIONES = ['', '', '', 'Degradado bajo.', 'Es para un evento.', 'Vengo con mi hijo.'];
const MOTIVOS = ['Me salió un viaje', 'No alcanzo a llegar', null];

interface Entrada {
  ahora: Date;
  horario: HorarioAtencion;
  cuentas: Cuenta[];
  servicios: Servicio[];
}

/** Un año de historia y tres semanas hacia adelante, sin cruces y dentro del horario. */
export function crearCitas({ ahora, horario, cuentas, servicios }: Entrada): Cita[] {
  const azar = crearAleatorio(42);
  const admin = cuentas.find(({ rol }) => rol === 'ADMIN')!;
  const clientes = cuentas.filter(({ rol }) => rol === 'CLIENTE');
  const [demo, ...otros] = clientes as [Cuenta, ...Cuenta[]];
  const hoy = claveDia(ahora);
  const cierre = aMinutos(horario.cierre);
  const citas: Cita[] = [];
  let futuras = 0;

  for (let salto = -DIAS_ATRAS; salto <= DIAS_ADELANTE; salto += 1) {
    const dia = sumarDias(hoy, salto);
    if (!abreEseDia(dia, horario)) continue;
    // El negocio crece con el año, y los días lejanos todavía se están llenando.
    const ocupacion = salto > 7 ? 0.25 : 0.35 + 0.3 * ((salto + DIAS_ATRAS) / DIAS_ATRAS);

    let minuto = aMinutos(horario.apertura);
    while (minuto < cierre) {
      const servicio = azar.elegir(servicios);
      if (azar.siguiente() > ocupacion || minuto + servicio.duracion > cierre) {
        minuto += horario.intervaloMinutos;
        continue;
      }
      const inicio = combinarDiaHora(dia, aHora(minuto));
      const fin = sumarMinutos(inicio, servicio.duracion);
      const yaTermino = new Date(fin) <= ahora;
      if (!yaTermino) futuras += 1;
      // La cuenta de demostración tiene dos citas por venir y una visita cada pocas semanas.
      const esDemo = futuras === 4 || futuras === 19 || (yaTermino && azar.siguiente() < 0.012);
      const cliente = esDemo ? demo : azar.elegir(otros);
      const cancelada = !(futuras === 4 || futuras === 19) && azar.siguiente() < 0.12;
      const estado: EstadoCita = cancelada ? 'CANCELADA' : yaTermino ? 'COMPLETADA' : 'PENDIENTE';

      const hace = (minutos: number) => sumarMinutos(ahora.toISOString(), -minutos);
      const creada = [sumarMinutos(inicio, -azar.entero(1, 9) * 24 * 60), hace(180)].sort()[0]!;
      const cierreCita = cancelada
        ? [sumarMinutos(inicio, -azar.entero(2, 20) * 60), hace(60)].sort()[0]!
        : fin;
      const motivo = cancelada ? azar.elegir(MOTIVOS) : null;

      const historial: CambioCita[] = [
        { fecha: creada, accion: 'CREADA', autor: cliente.nombre, detalle: null },
      ];
      if (estado !== 'PENDIENTE') {
        historial.push({
          fecha: cierreCita < creada ? creada : cierreCita,
          accion: estado,
          autor: cancelada ? cliente.nombre : admin.nombre,
          detalle: motivo,
        });
      }
      citas.push({
        id: `cita-${citas.length + 1}`,
        clienteId: cliente.id,
        servicioId: servicio.id,
        inicio,
        duracion: servicio.duracion,
        precio: servicio.precio,
        estado,
        descripcion: azar.elegir(DESCRIPCIONES),
        motivoCancelacion: motivo,
        creada,
        actualizada: historial.at(-1)!.fecha,
        historial,
      });
      minuto += Math.ceil(servicio.duracion / horario.intervaloMinutos) * horario.intervaloMinutos;
    }
  }

  // Una cita que ya pasó y nadie cerró: administración debe poder completarla o cancelarla.
  const olvidada = citas.findLast(({ estado }) => estado === 'COMPLETADA');
  if (olvidada) {
    olvidada.estado = 'PENDIENTE';
    olvidada.historial = olvidada.historial.slice(0, 1);
    olvidada.actualizada = olvidada.creada;
  }
  return citas;
}
