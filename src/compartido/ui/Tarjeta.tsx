import { Card, type CardRootProps } from 'heroui-native/card';
import { cn } from 'heroui-native/utils';

/** Contenedor redondeado de la app. */
export function Tarjeta({ className, ...resto }: CardRootProps) {
  return <Card {...resto} className={cn('rounded-3xl p-5', className)} />;
}
