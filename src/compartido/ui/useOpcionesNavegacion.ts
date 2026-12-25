import { useThemeColor } from 'heroui-native/hooks';
import { useReducedMotion } from 'react-native-reanimated';

/** Opciones comunes de los Stack: sin encabezado nativo y con el fondo de la marca. */
export function useOpcionesStack() {
  const fondo = useThemeColor('background');
  const reducido = useReducedMotion();
  return {
    headerShown: false,
    contentStyle: { backgroundColor: fondo },
    animation: reducido ? 'none' : 'slide_from_right',
    animationDuration: 250,
  } as const;
}

export function useOpcionesPestanas() {
  const [fondo, borde, activo, inactivo] = useThemeColor([
    'surface',
    'border',
    'foreground',
    'muted',
  ]);
  return {
    headerShown: false,
    tabBarActiveTintColor: activo,
    tabBarInactiveTintColor: inactivo,
    tabBarHideOnKeyboard: true,
    tabBarStyle: { backgroundColor: fondo, borderTopColor: borde },
    tabBarLabelStyle: { fontFamily: 'Barlow_600SemiBold', fontSize: 12 },
    tabBarItemStyle: { minHeight: 48 },
  } as const;
}
