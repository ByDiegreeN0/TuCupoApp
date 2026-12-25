import {
  FadeInDown,
  useReducedMotion,
  type CSSTransitionProperties,
} from 'react-native-reanimated';

/** Duraciones de la app, en milisegundos. Todo lo que responde a un toque dura de 200 a 300. */
export const DURACION = { rapida: 200, media: 250, lenta: 300 } as const;

const MAXIMO_ESCALONADO = 6;

/** Entrada de un elemento de lista. Reanimated la omite sola con "reducir movimiento". */
export function entradaEscalonada(indice = 0) {
  return FadeInDown.duration(DURACION.media).delay(Math.min(indice, MAXIMO_ESCALONADO) * 40);
}

/** Transición CSS que se apaga con "reducir movimiento" (Reanimated no lo hace por su cuenta). */
export function useTransicion(
  propiedades: CSSTransitionProperties['transitionProperty'],
): CSSTransitionProperties {
  const reducido = useReducedMotion();
  return {
    transitionProperty: propiedades,
    transitionDuration: reducido ? 0 : DURACION.rapida,
    transitionTimingFunction: 'ease-out',
  };
}
