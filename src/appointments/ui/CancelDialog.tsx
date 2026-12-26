import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { FormTextField } from '@/shared/ui/FormTextField';
import { AppDialog } from '@/shared/ui/AppDialog';
import { useNotices } from '@/shared/ui/useNotices';

import { useCancelAppointment } from '../application/mutations';

const { cancellation: t } = texts.appointments;

interface Props {
  appointmentId: string;
  isOpen: boolean;
  onClose: () => void;
}

/** Canceling cannot be undone: it always asks for confirmation. */
export function CancelDialog({ appointmentId, isOpen, onClose }: Props) {
  const notices = useNotices();
  const { mutate, isPending } = useCancelAppointment(appointmentId);
  const { control, handleSubmit } = useForm({ defaultValues: { reason: '' } });

  const cancel = handleSubmit(({ reason }) =>
    mutate(reason, {
      onSuccess: () => notices.success(t.done),
      onError: notices.error,
      onSettled: onClose,
    }),
  );

  return (
    <AppDialog isOpen={isOpen} onClose={onClose} title={t.title} detail={t.detail}>
      <FormTextField
        control={control}
        name="reason"
        label={t.reason}
        maxLength={200}
        returnKeyType="done"
      />
      <View className="gap-2">
        <AppButton
          text={t.confirm}
          variant="danger-soft"
          loading={isPending}
          onPress={() => void cancel()}
        />
        <AppButton text={t.keep} variant="ghost" disabled={isPending} onPress={onClose} />
      </View>
    </AppDialog>
  );
}
