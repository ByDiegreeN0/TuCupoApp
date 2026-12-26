import { Share, View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';
import { ShareIcon } from '@/shared/ui/icons';

import { useBusiness } from '../application/useBusiness';

const t = texts.business;

/** The code clients need to sign up, ready to be sent to them. */
export function BusinessCodeCard() {
  const business = useBusiness((state) => state.business);
  if (!business) return null;
  const { name, code } = business;
  const share = () => Share.share({ message: t.shareMessage(name, code) }).catch(() => {});
  return (
    <AppCard className="gap-4">
      <View className="gap-1">
        <AppText className="text-muted">{t.shareTitle}</AppText>
        <AppText variant="figure" selectable>
          {code}
        </AppText>
        <AppText variant="detail">{t.shareDetail}</AppText>
      </View>
      <AppButton text={t.share} icon={ShareIcon} variant="secondary" onPress={() => void share()} />
    </AppCard>
  );
}
