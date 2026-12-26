const fs = require('node:fs');
const path = require('node:path');

const {
  updateApp,
  switchPalette,
  contrast,
  readPalette,
  activePalette,
  palettes,
  paint,
  problems,
} = require('./brand');

const read = (currentPath) => fs.readFileSync(path.join(__dirname, '..', currentPath), 'utf8');
const active = activePalette(read('src/global.css'));

describe.each(palettes())('palette %s', (name) => {
  it('defines the same colors as the active one', () => {
    const { colors } = readPalette(name);
    expect(Object.keys(colors).sort()).toEqual(Object.keys(readPalette(active).colors).sort());
  });

  it('reads well', () => {
    expect(problems(readPalette(name))).toEqual([]);
  });
});

it('app.json matches the active palette (if this fails: npm run brand)', () => {
  const app = JSON.parse(read('app.json'));
  expect(app).toEqual(updateApp(app, readPalette(active)));
});

it('measures contrast the way WCAG asks', () => {
  expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 1);
  expect(contrast('#ec4899', '#ffffff')).toBeCloseTo(3.53, 2);
});

it('warns when text is unreadable on the primary color', () => {
  const { mode, colors } = readPalette(active);
  const unreadable = { ...colors, accent: '#f9a8d4', 'accent-foreground': '#ffffff' };
  expect(problems({ mode, colors: unreadable })).toContain(
    'Text on the primary color: --accent-foreground on --accent is 1.8 and must be 4.5 or more.',
  );
});

it('changes only the palette line', () => {
  const css = read('src/global.css');
  const next = switchPalette(css, 'other-brand');
  expect(activePalette(next)).toBe('other-brand');
  expect(switchPalette(next, active)).toBe(css);
});

it('a missing palette says which ones exist', () => {
  expect(() => readPalette('does-not-exist')).toThrow(active);
});

it('applies the palette to the native config without touching anything else', () => {
  const app = JSON.parse(read('app.json'));
  const splash = ({ plugins }) => plugins.find(([name]) => name === 'expo-splash-screen')[1];
  const { expo } = updateApp(app, {
    mode: 'light',
    colors: { background: '#fafafa', accent: '#123456' },
  });
  expect(expo).toMatchObject({
    slug: app.expo.slug,
    userInterfaceStyle: 'light',
    backgroundColor: '#fafafa',
    primaryColor: '#123456',
    android: { adaptiveIcon: { backgroundColor: '#fafafa' } },
  });
  expect(splash(expo)).toEqual({ ...splash(app.expo), backgroundColor: '#fafafa' });
});

it('paints a drawing with the palette colors', () => {
  const drawing = '<rect fill="var(--accent)"/><rect fill="var(--accent)" stroke="var(--muted)"/>';
  expect(paint(drawing, { accent: '#111111', muted: '#222222' })).toBe(
    '<rect fill="#111111"/><rect fill="#111111" stroke="#222222"/>',
  );
  expect(() => paint('<rect fill="var(--other)"/>', {})).toThrow(/--other/);
});
