import { Dialog } from 'heroui-native/dialog';
import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

interface Props extends PropsWithChildren {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  detail: string;
}

/** Centered window with title, explanation and full-width stacked actions. */
export function AppDialog({ isOpen, onClose, title, detail, children }: Props) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={(opens) => !opens && onClose()}>
      <Dialog.Portal className="px-5">
        {/* Tapping outside closes it, but screen readers use the buttons: the backdrop has no name. */}
        <Dialog.Overlay accessible={false} importantForAccessibility="no" />
        <KeyboardAvoidingView behavior="padding">
          <Dialog.Content className="gap-5 rounded-3xl p-6">
            <View className="gap-1.5">
              <Dialog.Title className="text-xl">{title}</Dialog.Title>
              <Dialog.Description className="text-base">{detail}</Dialog.Description>
            </View>
            {children}
          </Dialog.Content>
        </KeyboardAvoidingView>
      </Dialog.Portal>
    </Dialog>
  );
}
