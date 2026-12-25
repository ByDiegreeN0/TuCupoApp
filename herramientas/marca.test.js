const fs = require('node:fs');
const path = require('node:path');

const {
  actualizarApp,
  cambiarPaleta,
  contraste,
  leerPaleta,
  paletaActiva,
  paletas,
  pintar,
  problemas,
} = require('./marca');

const leer = (ruta) => fs.readFileSync(path.join(__dirname, '..', ruta), 'utf8');
const activa = paletaActiva(leer('src/global.css'));

describe.each(paletas())('paleta %s', (nombre) => {
  it('define los mismos colores que la activa', () => {
    const { colores } = leerPaleta(nombre);
    expect(Object.keys(colores).sort()).toEqual(Object.keys(leerPaleta(activa).colores).sort());
  });

  it('se lee bien', () => {
    expect(problemas(leerPaleta(nombre))).toEqual([]);
  });
});

it('app.json está al día con la paleta activa (si falla: npm run marca)', () => {
  const app = JSON.parse(leer('app.json'));
  expect(app).toEqual(actualizarApp(app, leerPaleta(activa)));
});

it('mide el contraste como lo pide WCAG', () => {
  expect(contraste('#ffffff', '#000000')).toBeCloseTo(21, 1);
  expect(contraste('#ec4899', '#ffffff')).toBeCloseTo(3.53, 2);
});

it('avisa cuando el texto no se lee sobre el color principal', () => {
  const { modo, colores } = leerPaleta(activa);
  const ilegible = { ...colores, accent: '#f9a8d4', 'accent-foreground': '#ffffff' };
  expect(problemas({ modo, colores: ilegible })).toContain(
    'Texto sobre el color principal: --accent-foreground sobre --accent mide 1.8 y debe medir 4.5 o más.',
  );
});

it('cambia solo la línea de la paleta', () => {
  const css = leer('src/global.css');
  const nuevo = cambiarPaleta(css, 'otra-marca');
  expect(paletaActiva(nuevo)).toBe('otra-marca');
  expect(cambiarPaleta(nuevo, activa)).toBe(css);
});

it('una paleta que no existe dice cuáles hay', () => {
  expect(() => leerPaleta('no-existe')).toThrow(activa);
});

it('lleva la paleta a la configuración nativa sin tocar lo demás', () => {
  const app = JSON.parse(leer('app.json'));
  const arranque = ({ plugins }) => plugins.find(([nombre]) => nombre === 'expo-splash-screen')[1];
  const { expo } = actualizarApp(app, {
    modo: 'light',
    colores: { background: '#fafafa', accent: '#123456' },
  });
  expect(expo).toMatchObject({
    slug: app.expo.slug,
    userInterfaceStyle: 'light',
    backgroundColor: '#fafafa',
    primaryColor: '#123456',
    android: { adaptiveIcon: { backgroundColor: '#fafafa' } },
  });
  expect(arranque(expo)).toEqual({ ...arranque(app.expo), backgroundColor: '#fafafa' });
});

it('pinta un dibujo con los colores de la paleta', () => {
  const dibujo = '<rect fill="var(--accent)"/><rect fill="var(--accent)" stroke="var(--muted)"/>';
  expect(pintar(dibujo, { accent: '#111111', muted: '#222222' })).toBe(
    '<rect fill="#111111"/><rect fill="#111111" stroke="#222222"/>',
  );
  expect(() => pintar('<rect fill="var(--otro)"/>', {})).toThrow(/--otro/);
});
