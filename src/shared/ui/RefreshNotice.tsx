import { Toast, useToast } from 'heroui-native/toast';
import { useEffect } from 'react';
import { View } from 'react-native';

import { retryFailedQueries, whenRefreshFails } from '@/shared/infrastructure/queryClient';
import { texts } from '@/shared/texts/es';

const ID = 'refresh-failed';
/** Longer than a plain notice: this one has to be read and answered. */
const DURATION = 8000;

/** Warns, on any screen, that what is shown could not be refreshed, and offers a retry. */
export function RefreshNotice() {
  const { toast } = useToast();
  useEffect(() => {
    // The same id: several queries failing at once show a single notice.
    whenRefreshFails(() =>
      toast.show({
        id: ID,
        duration: DURATION,
        // The built-in action measures 40 px, less than the 44 every control needs here.
        component: (props) => (
          <Toast {...props} variant="danger" className="flex-row items-center gap-3">
            <View className="flex-1">
              <Toast.Title>{texts.common.refreshError}</Toast.Title>
            </View>
            <Toast.Action
              size="md"
              accessibilityRole="button"
              accessibilityLabel={texts.common.retry}
              onPress={() => {
                props.hide(ID);
                void retryFailedQueries();
              }}
            >
              {texts.common.retry}
            </Toast.Action>
          </Toast>
        ),
      }),
    );
    return () => whenRefreshFails(() => {});
  }, [toast]);
  return null;
}
