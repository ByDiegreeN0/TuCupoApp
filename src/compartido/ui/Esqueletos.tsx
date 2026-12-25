import { Skeleton } from 'heroui-native/skeleton';
import { View } from 'react-native';

/** Bloque gris que late mientras llegan los datos. */
export function Hueso({ className = '' }: { className?: string }) {
  return <Skeleton variant="pulse" className={`rounded-3xl bg-surface-secondary ${className}`} />;
}

export function EsqueletoTarjetas({
  cantidad = 4,
  alto = 'h-24',
}: {
  cantidad?: number;
  alto?: string;
}) {
  return (
    <View className="gap-3">
      {Array.from({ length: cantidad }, (_, indice) => (
        <Hueso key={indice} className={`w-full ${alto}`} />
      ))}
    </View>
  );
}

export function EsqueletoDetalle() {
  return (
    <View className="gap-4 p-5">
      <Hueso className="h-44 w-full" />
      <Hueso className="h-64 w-full" />
    </View>
  );
}
