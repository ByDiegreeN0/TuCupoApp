import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Can, DevPanel, useSession } from '@/auth';
import { BusinessCodeCard } from '@/business';
import { texts } from '@/shared/texts/es';
import { formatDate } from '@/shared/utils/dates';
import { FadeInView } from '@/shared/ui/FadeInView';
import { PersonAvatar } from '@/shared/ui/PersonAvatar';
import { AppButton } from '@/shared/ui/AppButton';
import { AppDialog } from '@/shared/ui/AppDialog';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { DataRow } from '@/shared/ui/DataRow';
import { EditIcon, SignOutIcon } from '@/shared/ui/icons';
import { Screen } from '@/shared/ui/Screen';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';

import { useProfile } from '../application/profile';
import type { Profile } from '../domain/profile';

const t = texts.account;

export function AccountScreen() {
  const [signingOut, setSigningOut] = useState(false);
  return (
    <Screen title={t.title}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 12, gap: 16, paddingBottom: 40 }}
      >
        <QueryState query={useProfile()} skeleton={<CardsSkeleton count={1} height="h-80" />}>
          {(profile) => <Data profile={profile} />}
        </QueryState>
        {/* Whoever looks after the clients is the one who invites them. */}
        <Can permission="clients.read">
          <BusinessCodeCard />
        </Can>
        {/* Outside the query state: signing out is always possible, even if the network fails. */}
        <AppButton
          text={t.signOut}
          icon={SignOutIcon}
          variant="danger-soft"
          onPress={() => setSigningOut(true)}
        />
        <DevPanel />
      </ScrollView>
      <SignOutDialog isOpen={signingOut} onClose={() => setSigningOut(false)} />
    </Screen>
  );
}

function Data({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { name, email, phone, photo, birthDate } = profile;
  return (
    <FadeInView>
      <AppCard className="gap-4">
        <View className="flex-row items-center gap-4">
          <PersonAvatar name={name} photo={photo} size="lg" />
          <AppText variant="section" className="flex-1">
            {name}
          </AppText>
        </View>
        <View className="divide-y divide-separator">
          <DataRow label={t.email} value={email} />
          <DataRow label={t.phone} value={phone} />
          <DataRow label={t.birthDateShort} value={birthDate ? formatDate(birthDate) : t.noData} />
        </View>
        <Can permission="account.write">
          <AppButton
            text={t.edit}
            icon={EditIcon}
            variant="secondary"
            onPress={() => router.navigate('/account/edit')}
          />
        </Can>
      </AppCard>
    </FadeInView>
  );
}

function SignOutDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const signOut = useSession((session) => session.signOut);
  const [signingOut, setSigningOut] = useState(false);
  const exit = () => {
    setSigningOut(true);
    void signOut();
  };
  return (
    <AppDialog isOpen={isOpen} onClose={onClose} title={t.signOutTitle} detail={t.signOutDetail}>
      <View className="gap-2">
        <AppButton text={t.signOut} variant="danger-soft" loading={signingOut} onPress={exit} />
        <AppButton text={t.stay} variant="ghost" disabled={signingOut} onPress={onClose} />
      </View>
    </AppDialog>
  );
}
