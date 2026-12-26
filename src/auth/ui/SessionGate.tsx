import { useEffect, type PropsWithChildren } from 'react';
import { View } from 'react-native';

import { AppError } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { ErrorState } from '@/shared/ui/ErrorState';

import { useSession } from '../application/useSession';

interface Props extends PropsWithChildren {
  /** Called once it is known whether there is a session: time to remove the splash screen. */
  onResolved: () => void;
}

/** Restores the saved session and hides the app until the permissions are known. */
export function SessionGate({ onResolved, children }: Props) {
  const status = useSession((session) => session.status);
  const error = useSession((session) => session.error);
  const restore = useSession((session) => session.restore);
  const signOut = useSession((session) => session.signOut);

  useEffect(() => {
    if (useSession.getState().status === 'loading') void restore();
  }, [restore]);

  useEffect(() => {
    if (status !== 'loading') onResolved();
  }, [status, onResolved]);

  if (status === 'loading') return <View className="flex-1 bg-background" />;
  if (status === 'error') {
    return (
      <View className="flex-1 justify-center bg-background">
        <ErrorState
          title={texts.auth.sessionError}
          error={new AppError(error ?? 'UNKNOWN')}
          onRetry={() => void restore()}
        />
        {/* Retrying does not always help, for example with a blocked account. */}
        <View className="px-8">
          <AppButton text={texts.account.signOut} variant="ghost" onPress={() => void signOut()} />
        </View>
      </View>
    );
  }
  return <>{children}</>;
}
