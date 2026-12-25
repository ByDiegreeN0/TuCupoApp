import { ErrorApp } from '@/compartido/dominio/errores';

import { crearClienteHttp } from './clienteHttp';

function preparar(respuesta: { estado?: number; cuerpo?: unknown } | Error) {
  const pedir = jest.fn(async (_url: string, _opciones: RequestInit) => {
    if (respuesta instanceof Error) throw respuesta;
    const { estado = 200, cuerpo } = respuesta;
    const texto = cuerpo === undefined ? '' : JSON.stringify(cuerpo);
    return { ok: estado < 400, status: estado, text: async () => texto } as Response;
  });
  const http = crearClienteHttp({ base: 'https://api.co/v1/', token: () => 'abc', pedir });
  return { http, pedir };
}

async function codigoDe(promesa: Promise<unknown>) {
  return promesa.then(
    () => 'SIN_ERROR',
    (error: unknown) => (error instanceof ErrorApp ? error.codigo : error),
  );
}

it('envía token, parámetros definidos y cuerpo JSON', async () => {
  const { http, pedir } = preparar({ cuerpo: { id: '1' } });
  await http.get('/citas', { estado: 'PENDIENTE', desde: undefined, pagina: 2 });
  await http.post('/citas', { servicioId: 's1' });

  const [urlGet, opcionesGet] = pedir.mock.calls[0]!;
  expect(urlGet).toBe('https://api.co/v1/citas?estado=PENDIENTE&pagina=2');
  expect(opcionesGet.headers).toMatchObject({ Authorization: 'Bearer abc' });
  const [, opcionesPost] = pedir.mock.calls[1]!;
  expect(opcionesPost).toMatchObject({ method: 'POST', body: '{"servicioId":"s1"}' });
});

it('devuelve undefined si la respuesta no trae cuerpo', async () => {
  const { http } = preparar({ estado: 204 });
  await expect(http.delete('/x')).resolves.toBeUndefined();
});

it('usa el código de error que envía el backend', async () => {
  const { http } = preparar({
    estado: 409,
    cuerpo: { error: { codigo: 'CONFLICTO_HORARIO', mensaje: 'Ocupada' } },
  });
  expect(await codigoDe(http.post('/citas', {}))).toBe('CONFLICTO_HORARIO');
});

it.each([
  [401, 'NO_AUTENTICADO'],
  [403, 'SIN_PERMISO'],
  [404, 'NO_ENCONTRADO'],
  [422, 'VALIDACION'],
  [500, 'DESCONOCIDO'],
])('traduce un %i sin código reconocible a %s', async (estado, codigo) => {
  const { http } = preparar({ estado, cuerpo: { error: { codigo: 'ALGO_RARO' } } });
  expect(await codigoDe(http.get('/x'))).toBe(codigo);
});

it('traduce una caída de red a RED', async () => {
  const { http } = preparar(new TypeError('Network request failed'));
  expect(await codigoDe(http.get('/x'))).toBe('RED');
});
