import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppDialog } from '@/shared/ui/AppDialog';
import { RemoveIcon } from '@/shared/ui/icons';
import { useNotices } from '@/shared/ui/useNotices';

import { useRemoveService } from '../application/services';

const t = texts.services;

export function RemoveService({ serviceId }: { serviceId: string }) {
  const router = useRouter();
  const notices = useNotices();
  const [isOpen, setIsOpen] = useState(false);
  const { mutate, isPending } = useRemoveService();
  const close = () => setIsOpen(false);

  const remove = () =>
    mutate(serviceId, {
      onSuccess: ({ result }) => {
        // The server decides: with appointments, the service is deactivated and its history is kept.
        notices.success(result === 'DELETED' ? t.removed : t.deactivated);
        router.dismissTo('/services');
      },
      onError: notices.error,
      onSettled: close,
    });

  return (
    <>
      <AppButton
        text={t.remove}
        icon={RemoveIcon}
        variant="danger-soft"
        onPress={() => setIsOpen(true)}
      />
      <AppDialog isOpen={isOpen} onClose={close} title={t.removeTitle} detail={t.removeDetail}>
        <View className="gap-2">
          <AppButton
            text={t.removeConfirm}
            variant="danger-soft"
            loading={isPending}
            onPress={remove}
          />
          <AppButton text={t.keep} variant="ghost" disabled={isPending} onPress={close} />
        </View>
      </AppDialog>
    </>
  );
}
