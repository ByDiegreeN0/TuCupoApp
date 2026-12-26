interface Implementations<T> {
  mock: () => T;
  /** Added when connecting the backend. See docs/CONNECT_BACKEND.md. */
  api?: () => T;
}

/**
 * Decides where data comes from according to EXPO_PUBLIC_DATA_SOURCE (mock | api).
 * Without the variable it uses mock data, but only in development: a published app
 * must never show made-up data by accident.
 */
export function chooseSource<T>(
  name: string,
  { mock, api }: Implementations<T>,
  source: string | undefined = process.env.EXPO_PUBLIC_DATA_SOURCE,
  isDevelopment: boolean = __DEV__,
): T {
  if (source === 'mock' || (!source && isDevelopment)) return mock();
  if (!source) {
    throw new Error('Set EXPO_PUBLIC_DATA_SOURCE to "mock" or "api" before building the app.');
  }
  if (source !== 'api') {
    throw new Error(`EXPO_PUBLIC_DATA_SOURCE must be "mock" or "api", not "${source}".`);
  }
  if (!api) {
    throw new Error(`Missing HTTP implementation of ${name}. See docs/CONNECT_BACKEND.md.`);
  }
  return api();
}
