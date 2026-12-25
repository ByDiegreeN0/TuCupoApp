import { Dialog } from 'heroui-native/dialog';
import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

interface Props extends PropsWithChildren {
  abierto: boolean;
  alCerrar: () => void;
  titulo: string;
  detalle: string;
}

/** Ventana centrada con título, explicación y acciones apiladas a todo el ancho. */
export function Dialogo({ abierto, alCerrar, titulo, detalle, children }: Props) {
  return (
    <Dialog isOpen={abierto} onOpenChange={(abre) => !abre && alCerrar()}>
      <Dialog.Portal className="px-5">
        {/* Tocar fuera cierra, pero el lector de pantalla usa los botones: el fondo no tiene nombre. */}
        <Dialog.Overlay accessible={false} importantForAccessibility="no" />
        <KeyboardAvoidingView behavior="padding">
          <Dialog.Content className="gap-5 rounded-3xl p-6">
            <View className="gap-1.5">
              <Dialog.Title className="text-xl">{titulo}</Dialog.Title>
              <Dialog.Description className="text-base">{detalle}</Dialog.Description>
            </View>
            {children}
          </Dialog.Content>
        </KeyboardAvoidingView>
      </Dialog.Portal>
    </Dialog>
  );
}
