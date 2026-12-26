import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { texts } from '@/shared/texts/es';

import { AppButton } from './AppButton';
import { EmptyState } from './EmptyState';
import { AlertIcon } from './icons';

const t = texts.notFound;

export function NotFoundScreen() {
  const router = useRouter();
  return (
    <View className="flex-1 justify-center bg-background">
      <EmptyState
        icons={[AlertIcon]}
        title={t.title}
        detail={t.detail}
        action={<AppButton text={t.go} onPress={() => router.replace('/')} />}
      />
    </View>
  );
}
