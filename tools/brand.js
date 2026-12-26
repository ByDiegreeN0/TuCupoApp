/**
 * Changes the app's own brand with a single command: its icon, its splash screen and how it
 * looks before knowing the business. The colors of each business come from the backend.
 *
 *   npm run brand            reapplies the active palette (after editing it or changing a drawing)
 *   npm run brand pink       activates another palette from src/shared/theme/palettes/
 *
 * Updates the palette in src/global.css, the colors the system reads from app.json
 * and the images in assets/images/ that are drawn from assets/brand/.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const PALETTES = path.join(ROOT, 'src/shared/theme/palettes');
const CSS = path.join(ROOT, 'src/global.css');
const APP = path.join(ROOT, 'app.json');
const DRAWINGS = path.join(ROOT, 'assets/brand');
const IMAGES = path.join(ROOT, 'assets/images');

/** The service drawings belong to the sample barbershop: they keep its colors in any brand. */
const SAMPLE_PALETTE = 'red';

const PALETTE_IMPORT = /(@import '\.\/shared\/theme\/palettes\/)([\w-]+)(\.css')/;

/** Text on background, and the contrast WCAG AA asks for: 4.5 to read, 3 to tell shapes apart. */
const PAIRS = [
  ['Text on the primary color', 'accent-foreground', 'accent', 4.5],
  ['Primary color on the background', 'accent', 'background', 3],
  ['Primary color on cards', 'accent', 'surface', 3],
  ['Secondary button text', 'default-foreground', 'default', 4.5],
  ['Text on the background', 'foreground', 'background', 4.5],
  ['Text on cards', 'foreground', 'surface-tertiary', 4.5],
  ['Muted text on the background', 'muted', 'background', 4.5],
  ['Muted text on cards', 'muted', 'surface', 4.5],
  ['Muted text on cards', 'muted', 'surface-secondary', 4.5],
  ['Muted text in dialogs', 'muted', 'overlay', 4.5],
  ['Text typed in a field', 'field-foreground', 'field-background', 4.5],
  ['Placeholder inside a field', 'field-placeholder', 'field-background', 4.5],
  ['Field borders', 'field-border', 'background', 3],
  ['Completed status', 'success', 'surface', 4.5],
  ['Pending status', 'warning', 'surface', 4.5],
  ['Errors and cancel', 'danger', 'surface', 4.5],
  ['Errors and cancel', 'danger', 'overlay', 4.5],
  ['Cancel button', 'danger', 'danger-soft', 4.5],
  ['Cancel button in a dialog', 'danger', 'danger-soft-overlay', 4.5],
];

const palettes = () =>
  fs
    .readdirSync(PALETTES)
    .filter((file) => file.endsWith('.css'))
    .map((file) => path.basename(file, '.css'));

/** Reads a palette: whether it is light or dark, and its colors already resolved, without `var()`. */
function readPalette(name) {
  if (!palettes().includes(name)) {
    throw new Error(`There is no palette "${name}". Available: ${palettes().join(', ')}.`);
  }
  const css = fs
    .readFileSync(path.join(PALETTES, `${name}.css`), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const mode = /@variant (dark|light)\b/.exec(css)?.[1];
  if (!mode) throw new Error(`Palette "${name}" must have "@variant dark" or "@variant light".`);

  const declared = new Map([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v]));
  const resolver = (value) => {
    const other = /^var\(--([\w-]+)\)$/.exec(value)?.[1];
    return other ? resolver(declared.get(other) ?? '') : value;
  };
  const colors = {};
  for (const [token, value] of declared) {
    colors[token] = resolver(value);
    if (token !== 'backdrop' && !/^#[0-9a-f]{6}$/i.test(colors[token])) {
      throw new Error(
        `Palette "${name}": --${token} must be a color like #1a2b3c, not "${value}".`,
      );
    }
  }
  return { mode, colors };
}

function luminance(color) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(color.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one, other) {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** HeroUI's soft tint: 15% of the color over the background. */
const tint = (color, background) =>
  [1, 3, 5].reduce((hex, i) => {
    const [a, b] = [color, background].map((c) => parseInt(c.slice(i, i + 2), 16));
    return (
      hex +
      Math.round(a * 0.15 + b * 0.85)
        .toString(16)
        .padStart(2, '0')
    );
  }, '#');

/** What would be hard to read with this palette. Empty when everything is fine. */
const problems = ({ colors }) => {
  const { danger, background, overlay } = colors;
  const all = {
    ...colors,
    'danger-soft': tint(danger, background),
    'danger-soft-overlay': tint(danger, overlay),
  };
  return PAIRS.flatMap(([que, text, background, min]) => {
    const ratio = contrast(all[text], all[background]);
    // Truncated instead of rounded: 4.46 must not read as 4.5.
    const figure = (Math.floor(ratio * 10) / 10).toFixed(1);
    return ratio >= min
      ? []
      : [`${que}: --${text} on --${background} is ${figure} and must be ${min} or more.`];
  });
};

const activePalette = (css) => PALETTE_IMPORT.exec(css)?.[2];
const switchPalette = (css, name) => css.replace(PALETTE_IMPORT, `$1${name}$3`);

/** Colors the system uses before the app loads. */
function updateApp({ expo, ...rest }, { mode, colors }) {
  const { background: backgroundColor, accent: primaryColor } = colors;
  return {
    ...rest,
    expo: {
      ...expo,
      userInterfaceStyle: mode,
      backgroundColor,
      primaryColor,
      android: {
        ...expo.android,
        adaptiveIcon: { ...expo.android.adaptiveIcon, backgroundColor },
      },
      plugins: expo.plugins.map((plugin) =>
        plugin[0] === 'expo-splash-screen'
          ? [plugin[0], { ...plugin[1], backgroundColor }]
          : plugin,
      ),
    },
  };
}

const paint = (svg, colors) =>
  svg.replace(/var\(--([\w-]+)\)/g, (_, token) => {
    if (!colors[token])
      throw new Error(`The drawing uses --${token}, which is not in the palette.`);
    return colors[token];
  });

const canvas = (side, content) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}">${content}</svg>`;

const frame = (side, color, extra = '') =>
  `<rect width="${side}" height="${side}" fill="${color}" ${extra}/>`;

/** Centers the logo, `size` pixels wide, in a square of `side`. */
const center = (logo, side, size) => {
  const border = (side - size) / 2;
  return logo.replace('<svg', `<svg x="${border}" y="${border}" width="${size}" height="${size}"`);
};

/** The logo in white, with its non-light parts cut out: Android tints it as it likes. */
const silhouette = (drawing, side, size) => {
  const mask = drawing.replace(/var\(--([\w-]+)\)/g, (_, token) =>
    token === 'illustration-light' ? '#ffffff' : '#000000',
  );
  return canvas(
    side,
    `<mask id="silhouette">${center(mask, side, size)}</mask>` +
      frame(side, '#ffffff', 'mask="url(#silhouette)"'),
  );
};

function drawImages({ colors }) {
  // Loaded here because it is a binary: the tests and the other functions do not need it.
  const { Resvg } = require('@resvg/resvg-js');
  const save = (svg, file) =>
    fs.writeFileSync(path.join(IMAGES, file), new Resvg(svg).render().asPng());

  const read = (file) => fs.readFileSync(path.join(DRAWINGS, file), 'utf8');
  const files = fs.readdirSync(DRAWINGS, { recursive: true }).map((a) => a.replaceAll('\\', '/'));

  // Without logo.svg, the four logo images stay as the project left them.
  const withLogo = files.includes('logo.svg');
  if (withLogo) {
    const drawing = read('logo.svg');
    const logo = paint(drawing, colors);
    const background = frame(1024, colors.background);
    save(canvas(1024, background + center(logo, 1024, 660)), 'icon.png');
    save(canvas(1024, center(logo, 1024, 470)), 'android-icon-foreground.png');
    save(silhouette(drawing, 1024, 470), 'android-icon-monochrome.png');
    save(canvas(512, center(logo, 512, 480)), 'splash-icon.png');
  }

  const services = files.filter((file) => /^services\/.+\.svg$/.test(file));
  const sample = readPalette(SAMPLE_PALETTE).colors;
  for (const file of services) {
    save(paint(read(file), sample), file.replace(/svg$/, 'png'));
  }
  return services.length + (withLogo ? 4 : 0);
}

function apply(requested) {
  const css = fs.readFileSync(CSS, 'utf8');
  const name = requested ?? activePalette(css);
  const palette = readPalette(name);

  const images = drawImages(palette);
  const app = updateApp(JSON.parse(fs.readFileSync(APP, 'utf8')), palette);
  fs.writeFileSync(APP, `${JSON.stringify(app, null, 2)}\n`);
  fs.writeFileSync(CSS, switchPalette(css, name));

  console.log(`Palette "${name}" (${palette.mode === 'dark' ? 'dark' : 'light'}) applied.`);
  console.log(`Updated src/global.css, app.json and ${images} images.`);
  const notices = problems(palette);
  if (notices.length) console.warn(`\nWarning, this is hard to read:\n- ${notices.join('\n- ')}`);
  console.log('\nIf the app is open, close it and open it again to see the change.');
}

module.exports = {
  updateApp,
  switchPalette,
  contrast,
  readPalette,
  activePalette,
  palettes,
  paint,
  problems,
};

if (require.main === module) {
  try {
    apply(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
