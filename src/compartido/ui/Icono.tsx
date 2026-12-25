import { useThemeColor, type ThemeColor } from 'heroui-native/hooks';
import type { LucideIcon } from 'lucide-react-native';

interface Props {
  icono: LucideIcon;
  tono?: ThemeColor;
  tamano?: number;
}

/** Los íconos son decorativos: la etiqueta accesible va en el control que los contiene. */
export function Icono({ icono: Figura, tono = 'foreground', tamano = 20 }: Props) {
  const color = useThemeColor(tono);
  return <Figura size={tamano} color={color} strokeWidth={2} aria-hidden />;
}
