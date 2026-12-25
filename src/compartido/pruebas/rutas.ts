/** Abre las rutas reales de src/app dentro de Jest. Úsalo en vez de importar renderRouter directamente. */
import { act, renderRouter } from 'expo-router/testing-library';

// El simulador de Reanimated que instala expo-router no trae `modify`, que usa HeroUI en sus avisos.
// Se completa el mismo objeto porque para este momento otras librerías ya lo cargaron.
jest.requireMock('react-native-reanimated').useSharedValue = <T>(inicial: T) => {
  let value = inicial;
  const fijar = (nuevo: T | ((anterior: T) => T)) => {
    value = nuevo instanceof Function ? nuevo(value) : nuevo;
  };
  return {
    get value() {
      return value;
    },
    set value(nuevo: T) {
      value = nuevo;
    },
    get: () => value,
    set: fijar,
    modify: fijar,
    addListener: () => {},
    removeListener: () => {},
    _isReanimatedSharedValue: true,
  };
};

export async function abrirRuta(url: string) {
  const { getPathname } = await renderRouter('./src/app', { initialUrl: url });
  await act(async () => {});
  return getPathname;
}
