import { Skeleton } from 'heroui-native/skeleton';
import { View } from 'react-native';

export function EsqueletoTarjetas({ cantidad = 4, alto = 'h-24' }: { cantidad?: number; alto?: string }) {
  return (
    <View className="gap-3">
      {Array.from({ length: cantidad }, (_, indice) => (
        <Skeleton key={indice} className={`w-full rounded-3xl ${alto}`} />
      ))}
    </View>
  );
}

export function EsqueletoDetalle() {
  return (
    <View className="gap-4 p-5">
      <Skeleton className="h-44 w-full rounded-3xl" />
      <Skeleton className="h-64 w-full rounded-3xl" />
    </View>
  );
}
