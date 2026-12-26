/**
 * Makes the factories choose the HTTP implementations, with a fake `fetch`.
 * Import it before them: they choose as soon as they are loaded.
 */
export const API_URL = 'https://api.test/v1';

export const request = jest.fn<Promise<Response>, [string, RequestInit]>();

process.env.EXPO_PUBLIC_DATA_SOURCE = 'api';
process.env.EXPO_PUBLIC_API_URL = API_URL;
globalThis.fetch = request as unknown as typeof fetch;

export function answer(status: number, body?: unknown): void {
  const text = body === undefined ? '' : JSON.stringify(body);
  request.mockResolvedValue({ ok: status < 400, status, text: async () => text } as Response);
}
