import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { Spinner } from 'heroui-native/spinner';
import { useThemeColor } from 'heroui-native/hooks';
import { useState, type ReactElement, type ReactNode } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import { textos } from '@/compartido/textos/es';

import { Aparecer } from './Aparecer';
import { EsqueletoTarjetas } from './Esqueletos';
import { EstadoConsulta } from './EstadoConsulta';

interface Props<T> {
  consulta: UseInfiniteQueryResult<{ elementos: T[]; total: number }>;
  clave: (elemento: T) => string;
  dibujar: (elemento: T) => ReactElement;
  vacio: ReactNode;
  /** Se desplaza con la lista y se ve siempre, aunque la lista cargue, falle o esté vacía. */
  encabezado?: ReactElement;
  /** Al deslizar hacia abajo. Por defecto vuelve a pedir esta lista. */
  alRefrescar?: () => Promise<unknown>;
}

/** Lista que pide más al llegar al final, con los cuatro estados y deslizar para actualizar. */
export function ListaPaginada<T>({
  consulta,
  clave,
  dibujar,
  vacio,
  encabezado,
  alRefrescar,
}: Props<T>) {
  const { data, hasNextPage, isFetchingNextPage, isPlaceholderData, fetchNextPage, refetch } =
    consulta;
  const [refrescando, setRefrescando] = useState(false);
  const [acento, superficie] = useThemeColor(['accent-foreground', 'surface-tertiary']);

  async function refrescar() {
    setRefrescando(true);
    await (alRefrescar ?? refetch)();
    setRefrescando(false);
  }

  return (
    <FlatList
      data={data?.elementos ?? []}
      keyExtractor={clave}
      extraData={isPlaceholderData}
      renderItem={({ item, index }) => (
        <Aparecer indice={index}>
          {/* Atenuada mientras llega el resultado del nuevo filtro. */}
          <View className={isPlaceholderData ? 'opacity-40' : undefined}>{dibujar(item)}</View>
        </Aparecer>
      )}
      contentContainerStyle={{ padding: 20, paddingTop: 12, gap: 12, flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
      }}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={() => void refrescar()}
          tintColor={acento}
          colors={[acento]}
          progressBackgroundColor={superficie}
        />
      }
      ListHeaderComponent={encabezado}
      ListEmptyComponent={
        <EstadoConsulta
          consulta={consulta}
          esqueleto={<EsqueletoTarjetas />}
          estaVacio={({ elementos }) => elementos.length === 0}
          vacio={vacio}
        >
          {() => null}
        </EstadoConsulta>
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <View className="items-center py-4">
            <Spinner color="default" accessibilityLabel={textos.comunes.cargando} />
          </View>
        ) : undefined
      }
    />
  );
}
