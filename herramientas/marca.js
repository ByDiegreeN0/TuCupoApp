/**
 * Cambia la marca de la app con un solo comando.
 *
 *   npm run marca            vuelve a aplicar la paleta activa (tras editarla o cambiar un dibujo)
 *   npm run marca rosado     activa otra paleta de src/compartido/tema/paletas/
 *
 * Actualiza la paleta de src/global.css, los colores que el sistema lee de app.json
 * y las imágenes de assets/images/ que se dibujan a partir de assets/marca/.
 */
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const PALETAS = path.join(RAIZ, 'src/compartido/tema/paletas');
const CSS = path.join(RAIZ, 'src/global.css');
const APP = path.join(RAIZ, 'app.json');
const DIBUJOS = path.join(RAIZ, 'assets/marca');
const IMAGENES = path.join(RAIZ, 'assets/images');

const IMPORTE = /(@import '\.\/compartido\/tema\/paletas\/)([\w-]+)(\.css')/;

/** Texto sobre fondo, y el contraste que pide WCAG AA: 4.5 para leer, 3 para distinguir formas. */
const PARES = [
  ['Texto sobre el color principal', 'accent-foreground', 'accent', 4.5],
  ['Color principal sobre el fondo', 'accent', 'background', 3],
  ['Color principal sobre las tarjetas', 'accent', 'surface', 3],
  ['Texto del botón secundario', 'default-foreground', 'default', 4.5],
  ['Texto sobre el fondo', 'foreground', 'background', 4.5],
  ['Texto sobre las tarjetas', 'foreground', 'surface-tertiary', 4.5],
  ['Texto suave sobre el fondo', 'muted', 'background', 4.5],
  ['Texto suave sobre las tarjetas', 'muted', 'surface', 4.5],
  ['Texto suave sobre las tarjetas', 'muted', 'surface-secondary', 4.5],
  ['Texto suave en los diálogos', 'muted', 'overlay', 4.5],
  ['Texto escrito en un campo', 'field-foreground', 'field-background', 4.5],
  ['Ejemplo dentro de un campo', 'field-placeholder', 'field-background', 4.5],
  ['Borde de los campos', 'field-border', 'background', 3],
  ['Estado completado', 'success', 'surface', 4.5],
  ['Estado pendiente', 'warning', 'surface', 4.5],
  ['Errores y cancelar', 'danger', 'surface', 4.5],
  ['Errores y cancelar', 'danger', 'overlay', 4.5],
  ['Botón de cancelar', 'danger', 'danger-soft', 4.5],
  ['Botón de cancelar en un diálogo', 'danger', 'danger-soft-overlay', 4.5],
];

const paletas = () =>
  fs
    .readdirSync(PALETAS)
    .filter((archivo) => archivo.endsWith('.css'))
    .map((archivo) => path.basename(archivo, '.css'));

/** Lee una paleta: si es clara u oscura y sus colores ya resueltos, sin `var()`. */
function leerPaleta(nombre) {
  if (!paletas().includes(nombre)) {
    throw new Error(`No existe la paleta "${nombre}". Hay: ${paletas().join(', ')}.`);
  }
  const css = fs
    .readFileSync(path.join(PALETAS, `${nombre}.css`), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const modo = /@variant (dark|light)\b/.exec(css)?.[1];
  if (!modo)
    throw new Error(`La paleta "${nombre}" debe tener "@variant dark" o "@variant light".`);

  const escritos = new Map([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v]));
  const resolver = (valor) => {
    const otro = /^var\(--([\w-]+)\)$/.exec(valor)?.[1];
    return otro ? resolver(escritos.get(otro) ?? '') : valor;
  };
  const colores = {};
  for (const [token, valor] of escritos) {
    colores[token] = resolver(valor);
    if (token !== 'backdrop' && !/^#[0-9a-f]{6}$/i.test(colores[token])) {
      throw new Error(
        `Paleta "${nombre}": --${token} debe ser un color como #1a2b3c, no "${valor}".`,
      );
    }
  }
  return { modo, colores };
}

function luminancia(color) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(color.slice(i, i + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(uno, otro) {
  const [claro, oscuro] = [luminancia(uno), luminancia(otro)].sort((a, b) => b - a);
  return (claro + 0.05) / (oscuro + 0.05);
}

/** El tinte suave de HeroUI: 15 % del color sobre el fondo. */
const tinte = (color, fondo) =>
  [1, 3, 5].reduce((hex, i) => {
    const [a, b] = [color, fondo].map((c) => parseInt(c.slice(i, i + 2), 16));
    return (
      hex +
      Math.round(a * 0.15 + b * 0.85)
        .toString(16)
        .padStart(2, '0')
    );
  }, '#');

/** Lo que costaría leer con esta paleta. Vacío si todo está bien. */
const problemas = ({ colores }) => {
  const { danger, background, overlay } = colores;
  const todos = {
    ...colores,
    'danger-soft': tinte(danger, background),
    'danger-soft-overlay': tinte(danger, overlay),
  };
  return PARES.flatMap(([que, texto, fondo, minimo]) => {
    const mide = contraste(todos[texto], todos[fondo]);
    // Se recorta en vez de redondear: 4.46 no debe leerse como 4.5.
    const cifra = (Math.floor(mide * 10) / 10).toFixed(1);
    return mide >= minimo
      ? []
      : [`${que}: --${texto} sobre --${fondo} mide ${cifra} y debe medir ${minimo} o más.`];
  });
};

const paletaActiva = (css) => IMPORTE.exec(css)?.[2];
const cambiarPaleta = (css, nombre) => css.replace(IMPORTE, `$1${nombre}$3`);

/** Colores que el sistema usa antes de que la app cargue. */
function actualizarApp({ expo, ...resto }, { modo, colores }) {
  const { background: backgroundColor, accent: primaryColor } = colores;
  return {
    ...resto,
    expo: {
      ...expo,
      userInterfaceStyle: modo,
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

const pintar = (svg, colores) =>
  svg.replace(/var\(--([\w-]+)\)/g, (_, token) => {
    if (!colores[token]) throw new Error(`El dibujo usa --${token}, que no está en la paleta.`);
    return colores[token];
  });

const lienzo = (lado, contenido) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}">${contenido}</svg>`;

const cuadro = (lado, color, extra = '') =>
  `<rect width="${lado}" height="${lado}" fill="${color}" ${extra}/>`;

/** Centra el logo, de `medida` píxeles, en un cuadrado de `lado`. */
const centrar = (logo, lado, medida) => {
  const borde = (lado - medida) / 2;
  return logo.replace(
    '<svg',
    `<svg x="${borde}" y="${borde}" width="${medida}" height="${medida}"`,
  );
};

/** El logo en blanco, con las partes que no son claras recortadas: Android lo tiñe a su gusto. */
const silueta = (dibujo, lado, medida) => {
  const mascara = dibujo.replace(/var\(--([\w-]+)\)/g, (_, token) =>
    token === 'ilustracion-claro' ? '#ffffff' : '#000000',
  );
  return lienzo(
    lado,
    `<mask id="silueta">${centrar(mascara, lado, medida)}</mask>` +
      cuadro(lado, '#ffffff', 'mask="url(#silueta)"'),
  );
};

function dibujarImagenes({ colores }) {
  // Se carga aquí porque es un binario: las pruebas y las demás funciones no lo necesitan.
  const { Resvg } = require('@resvg/resvg-js');
  const guardar = (svg, archivo) =>
    fs.writeFileSync(path.join(IMAGENES, archivo), new Resvg(svg).render().asPng());

  const leer = (archivo) => fs.readFileSync(path.join(DIBUJOS, archivo), 'utf8');
  const archivos = fs.readdirSync(DIBUJOS, { recursive: true }).map((a) => a.replaceAll('\\', '/'));

  // Sin logo.svg, las cuatro imágenes del logo quedan como las haya puesto el proyecto.
  const conLogo = archivos.includes('logo.svg');
  if (conLogo) {
    const dibujo = leer('logo.svg');
    const logo = pintar(dibujo, colores);
    const fondo = cuadro(1024, colores.background);
    guardar(lienzo(1024, fondo + centrar(logo, 1024, 660)), 'icon.png');
    guardar(lienzo(1024, centrar(logo, 1024, 470)), 'android-icon-foreground.png');
    guardar(silueta(dibujo, 1024, 470), 'android-icon-monochrome.png');
    guardar(lienzo(512, centrar(logo, 512, 480)), 'splash-icon.png');
  }

  const servicios = archivos.filter((archivo) => /^servicios\/.+\.svg$/.test(archivo));
  for (const archivo of servicios) {
    guardar(pintar(leer(archivo), colores), archivo.replace(/svg$/, 'png'));
  }
  return servicios.length + (conLogo ? 4 : 0);
}

function aplicar(pedida) {
  const css = fs.readFileSync(CSS, 'utf8');
  const nombre = pedida ?? paletaActiva(css);
  const paleta = leerPaleta(nombre);

  const imagenes = dibujarImagenes(paleta);
  const app = actualizarApp(JSON.parse(fs.readFileSync(APP, 'utf8')), paleta);
  fs.writeFileSync(APP, `${JSON.stringify(app, null, 2)}\n`);
  fs.writeFileSync(CSS, cambiarPaleta(css, nombre));

  console.log(`Paleta "${nombre}" (${paleta.modo === 'dark' ? 'oscura' : 'clara'}) aplicada.`);
  console.log(`Actualicé src/global.css, app.json y ${imagenes} imágenes.`);
  const avisos = problemas(paleta);
  if (avisos.length) console.warn(`\nCuidado, esto se lee mal:\n- ${avisos.join('\n- ')}`);
  console.log('\nSi la app está abierta, ciérrala y vuelve a abrirla para ver el cambio.');
}

module.exports = {
  actualizarApp,
  cambiarPaleta,
  contraste,
  leerPaleta,
  paletaActiva,
  paletas,
  pintar,
  problemas,
};

if (require.main === module) {
  try {
    aplicar(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
