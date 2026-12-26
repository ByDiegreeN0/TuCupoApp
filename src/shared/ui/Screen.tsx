import { useRouter } from 'expo-router';
import type { PropsWithChildren, ReactNode } from 'react';
import { View } from 'react-native';

import { texts } from '@/shared/texts/es';

import { IconButton } from './IconButton';
import { BackIcon } from './icons';
import { AppText } from './AppText';

interface Props extends PropsWithChildren {
  title: string;
  detail?: string;
  /** Shows the arrow. Accepts its own action, for example the previous step. */
  back?: boolean | (() => void);
  action?: ReactNode;
}

/** Goes back; when reached by a direct link, goes to the start. */
export function useGoBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

export function Screen({ title, detail, back = false, action, children }: Props) {
  const goBack = useGoBack();
  return (
    <View className="flex-1 bg-background pt-safe">
      <View className="min-h-16 flex-row items-center gap-3 px-5 py-2">
        {back && (
          <IconButton
            icon={BackIcon}
            label={texts.common.goBack}
            onPress={typeof back === 'function' ? back : goBack}
          />
        )}
        <View className="flex-1">
          <AppText variant={back ? 'section' : 'screen'} numberOfLines={2}>
            {title}
          </AppText>
          {detail && <AppText variant="detail">{detail}</AppText>}
        </View>
        {action}
      </View>
      {children}
    </View>
  );
}
