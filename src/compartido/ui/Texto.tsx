import { cn } from 'heroui-native/utils';
import { Text, type TextProps } from 'react-native';

const VARIANTES = {
  /** Título de pantalla. */
  pantalla: 'font-cifra text-4xl text-foreground',
  /** Encabezado de una sección. */
  seccion: 'font-cifra text-2xl text-foreground',
  /** Horas, fechas y cifras protagonistas. El tamaño se define con className. */
  cifra: 'font-cifra text-3xl text-foreground',
  titulo: 'font-semibold text-base text-foreground',
  cuerpo: 'font-normal text-base text-foreground',
  detalle: 'font-normal text-sm text-muted',
} as const;

interface Props extends TextProps {
  variante?: keyof typeof VARIANTES;
}

export function Texto({ variante = 'cuerpo', className, ...resto }: Props) {
  const esEncabezado = variante === 'pantalla' || variante === 'seccion';
  return (
    <Text
      accessibilityRole={esEncabezado ? 'header' : undefined}
      maxFontSizeMultiplier={1.5}
      {...resto}
      className={cn(VARIANTES[variante], className)}
    />
  );
}
