import { setBackgroundColorAsync } from 'expo-system-ui';
import { Uniwind } from 'uniwind';

import { createPalette, type BrandTheme } from './palette';

/** Dresses the whole app, already on screen, in the colors of a business. */
export function applyTheme(theme: BrandTheme): void {
  const mode = theme.mode === 'DARK' ? 'dark' : 'light';
  const palette = createPalette(theme);
  // The colors go first: when the mode changes they are already there.
  Uniwind.updateCSSVariables(mode, palette);
  Uniwind.setTheme(mode);
  // What the phone paints behind the app, for example while the keyboard moves.
  setBackgroundColorAsync(palette['--background']).catch(() => {});
}
