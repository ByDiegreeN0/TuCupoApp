import { Button, type ButtonRootProps } from 'heroui-native/button';
import { useThemeColor } from 'heroui-native/hooks';
import { Spinner } from 'heroui-native/spinner';
import type { LucideIcon } from 'lucide-react-native';

import { textos } from '@/compartido/textos/es';

import { Icono } from './Icono';

const TONOS = {
  primary: 'accent-foreground',
  secondary: 'foreground',
  outline: 'foreground',
  ghost: 'foreground',
  'danger-soft': 'danger',
} as const;

const CLASES_TEXTO = {
  'accent-foreground': 'text-accent-foreground',
  foreground: 'text-foreground',
  danger: 'text-danger',
} as const;

interface Props {
  texto: string;
  onPress: () => void;
  icono?: LucideIcon;
  variante?: keyof typeof TONOS;
  tamano?: Extract<ButtonRootProps['size'], 'md' | 'lg'>;
  cargando?: boolean;
  deshabilitado?: boolean;
  /** Cuando el texto no basta fuera de contexto, por ejemplo "Agendar" en cada tarjeta. */
  etiqueta?: string;
  className?: string;
}

/** Botón de la app: siempre de 48 px o más, con estado de carga incluido. */
export function Boton({
  texto,
  onPress,
  icono,
  variante = 'primary',
  tamano = 'lg',
  cargando = false,
  deshabilitado = false,
  etiqueta,
  className,
}: Props) {
  const tono = TONOS[variante];
  const color = useThemeColor(tono);
  return (
    <Button
      variant={variante}
      size={tamano}
      onPress={onPress}
      isDisabled={deshabilitado || cargando}
      accessibilityLabel={etiqueta ?? texto}
      accessibilityState={{ disabled: deshabilitado || cargando, busy: cargando }}
      className={className}
    >
      {cargando ? (
        <Spinner
          size="sm"
          color={color}
          accessibilityLabel={textos.comunes.cargando}
          // Sigue girando. Sin esto, su salida animada deja el botón vacío en pantalla al desmontarse.
          animation="disabled"
        />
      ) : (
        icono && <Icono icono={icono} tono={tono} />
      )}
      <Button.Label
        className={`shrink font-semibold ${CLASES_TEXTO[tono]}`}
        maxFontSizeMultiplier={1.4}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {texto}
      </Button.Label>
    </Button>
  );
}
