import {
  FadeInDown,
  useReducedMotion,
  type CSSTransitionProperties,
} from 'react-native-reanimated';

/** The app's durations, in milliseconds. Anything that answers a tap lasts 200 to 300. */
export const DURATION = { fast: 200, medium: 250, slow: 300 } as const;

const MAX_STAGGERED = 6;

/** Entrance of a list item. Reanimated skips it on its own with "reduce motion". */
export function staggeredEntering(index = 0) {
  return FadeInDown.duration(DURATION.medium).delay(Math.min(index, MAX_STAGGERED) * 40);
}

/** CSS transition that turns off with "reduce motion" (Reanimated does not do it by itself). */
export function useCssTransition(
  properties: CSSTransitionProperties['transitionProperty'],
): CSSTransitionProperties {
  const reducedMotion = useReducedMotion();
  return {
    transitionProperty: properties,
    transitionDuration: reducedMotion ? 0 : DURATION.fast,
    transitionTimingFunction: 'ease-out',
  };
}
