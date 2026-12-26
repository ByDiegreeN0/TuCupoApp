import { useToast } from 'heroui-native/toast';

import { errorCodeOf } from '@/shared/domain/errors';
import { errorMessage } from '@/shared/texts/es';

/** Brief messages that confirm an action or explain why it was not possible. */
export function useNotices() {
  const { toast } = useToast();
  return {
    success: (message: string) => toast.show({ variant: 'success', label: message }),
    error: (error: unknown) =>
      toast.show({ variant: 'danger', label: errorMessage(errorCodeOf(error)) }),
  };
}
