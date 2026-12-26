import { Switch } from 'heroui-native/switch';
import { View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';
import { useNotices } from '@/shared/ui/useNotices';

import { useDevTools } from '../application/useDevTools';

const { devTools: t } = texts.auth;

/** Switches users and simulates failures. Not rendered in production or with the real backend. */
export function DevPanel() {
  const tools = useDevTools();
  const notices = useNotices();
  if (!tools) return null;
  const { signInAs, changing, networkDown, simulateFailure } = tools;
  const signIn = (who: Parameters<typeof signInAs>[0]) => signInAs(who).catch(notices.error);

  return (
    <AppCard variant="secondary" className="gap-4">
      <View>
        <AppText variant="title">{t.title}</AppText>
        <AppText variant="detail">{t.detail}</AppText>
      </View>
      <View className="gap-2">
        <AppButton
          text={t.signInAsAdmin}
          variant="outline"
          size="md"
          disabled={changing}
          onPress={() => signIn('admin')}
        />
        <AppButton
          text={t.signInAsClient}
          variant="outline"
          size="md"
          disabled={changing}
          onPress={() => signIn('client')}
        />
        <AppButton
          text={t.signInAsSpaAdmin}
          variant="outline"
          size="md"
          disabled={changing}
          onPress={() => signIn('spaAdmin')}
        />
        <AppButton
          text={t.signInAsSpaClient}
          variant="outline"
          size="md"
          disabled={changing}
          onPress={() => signIn('spaClient')}
        />
      </View>
      <View className="min-h-12 flex-row items-center justify-between">
        <AppText>{t.simulateFailure}</AppText>
        <Switch
          isSelected={networkDown}
          onSelectedChange={simulateFailure}
          accessibilityLabel={t.simulateFailure}
          hitSlop={12}
          className="border border-field-border"
        />
      </View>
    </AppCard>
  );
}
