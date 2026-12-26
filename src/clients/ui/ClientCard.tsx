import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { routes } from '@/shared/navigation/routes';
import { PersonAvatar } from '@/shared/ui/PersonAvatar';
import { Icon } from '@/shared/ui/Icon';
import { ForwardIcon } from '@/shared/ui/icons';
import { AppText } from '@/shared/ui/AppText';

import type { Client } from '../domain/client';

export function ClientCard({ client }: { client: Client }) {
  const router = useRouter();
  const { id, name, phone, email, photo } = client;
  return (
    <Pressable
      onPress={() => router.navigate(routes.client(id))}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${phone}, ${email}`}
      className="flex-row items-center gap-4 rounded-3xl bg-surface p-4 active:bg-surface-tertiary"
    >
      <PersonAvatar name={name} photo={photo} />
      <View className="flex-1">
        <AppText variant="title" numberOfLines={1}>
          {name}
        </AppText>
        <AppText variant="detail">{phone}</AppText>
        <AppText variant="detail" numberOfLines={1}>
          {email}
        </AppText>
      </View>
      <Icon icon={ForwardIcon} tone="muted" />
    </Pressable>
  );
}
