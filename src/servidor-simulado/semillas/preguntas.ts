import type { PreguntaFrecuente } from '@/preguntas-frecuentes/dominio/preguntaFrecuente';

export const PREGUNTAS: PreguntaFrecuente[] = [
  {
    id: 'pregunta-1',
    pregunta: '¿Cómo agendo una cita?',
    respuesta:
      'En Inicio toca "Agendar cita", elige el servicio, el día y una hora libre. Al confirmar, la cita queda reservada de inmediato.',
  },
  {
    id: 'pregunta-2',
    pregunta: '¿Puedo cancelar mi cita?',
    respuesta:
      'Sí, mientras esté pendiente. Abre la cita desde Inicio y toca "Cancelar cita". La hora queda libre para otra persona.',
  },
  {
    id: 'pregunta-3',
    pregunta: '¿Cómo cambio la fecha de mi cita?',
    respuesta:
      'Cancela la cita y agenda una nueva, o llámanos y la movemos por ti.',
  },
  {
    id: 'pregunta-4',
    pregunta: '¿Qué pasa si llego tarde?',
    respuesta:
      'Te esperamos 10 minutos. Después de ese tiempo puede que solo alcancemos a hacer una parte del servicio.',
  },
  {
    id: 'pregunta-5',
    pregunta: '¿Cuál es el horario de atención?',
    respuesta: 'De lunes a sábado, de 8:00 a. m. a 6:00 p. m. Los domingos no abrimos.',
  },
  {
    id: 'pregunta-6',
    pregunta: '¿Cómo pago?',
    respuesta: 'Pagas en el local al terminar: efectivo, tarjeta o transferencia.',
  },
  {
    id: 'pregunta-7',
    pregunta: 'Si el precio sube, ¿cambia el de mi cita?',
    respuesta: 'No. Pagas el precio que viste al reservar.',
  },
  {
    id: 'pregunta-8',
    pregunta: '¿Puedo llevar a un niño?',
    respuesta: 'Claro. Elige "Corte infantil", que incluye silla especial para menores de 10 años.',
  },
];
