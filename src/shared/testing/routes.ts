/** Opens the real routes of src/app inside Jest. Use it instead of importing renderRouter directly. */
import { act, renderRouter } from 'expo-router/testing-library';

// The Reanimated mock installed by expo-router lacks `modify`, which HeroUI uses in its toasts.
// The same object is completed because by now other libraries have already loaded it.
jest.requireMock('react-native-reanimated').useSharedValue = <T>(initial: T) => {
  let value = initial;
  const set = (next: T | ((previous: T) => T)) => {
    value = next instanceof Function ? next(value) : next;
  };
  return {
    get value() {
      return value;
    },
    set value(next: T) {
      value = next;
    },
    get: () => value,
    set,
    modify: set,
    addListener: () => {},
    removeListener: () => {},
    _isReanimatedSharedValue: true,
  };
};

export async function openRoute(url: string) {
  const { getPathname } = await renderRouter('./src/app', { initialUrl: url });
  await act(async () => {});
  return getPathname;
}
