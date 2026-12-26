import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { maskDate, visibleDate } from '@/shared/domain/validations';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { FormTextField } from '@/shared/ui/FormTextField';
import { DetailSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { DataRow } from '@/shared/ui/DataRow';
import { Form } from '@/shared/ui/Form';
import { Screen, useGoBack } from '@/shared/ui/Screen';
import { ImageField } from '@/shared/ui/ImageField';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';
import { useNotices } from '@/shared/ui/useNotices';

import { useUpdateProfile, useProfile } from '../application/profile';
import { profileSchema } from '../domain/schema';
import type { Profile } from '../domain/profile';

const t = texts.account;

export function EditAccountScreen() {
  return (
    <Screen title={t.edit} back>
      <QueryState query={useProfile()} skeleton={<DetailSkeleton />}>
        {(profile) => <ProfileForm profile={profile} />}
      </QueryState>
    </Screen>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const notices = useNotices();
  const goBack = useGoBack();
  const { mutate, isPending } = useUpdateProfile();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      phone: profile.phone,
      birthDate: visibleDate(profile.birthDate),
      photo: profile.photo,
    },
  });
  const save = handleSubmit((data) =>
    mutate(data, {
      onSuccess: () => {
        notices.success(t.saved);
        goBack();
      },
      onError: notices.error,
    }),
  );

  return (
    <Form>
      <Controller
        control={control}
        name="photo"
        render={({ field }) => (
          <ImageField
            value={field.value}
            onChange={field.onChange}
            aspectRatio={[1, 1]}
            label={t.photo}
            round
          />
        )}
      />
      <FormTextField control={control} name="name" label={t.name} autoComplete="name" />
      <FormTextField
        control={control}
        name="phone"
        label={t.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <FormTextField
        control={control}
        name="birthDate"
        label={t.birthDate}
        placeholder={t.birthDatePlaceholder}
        keyboardType="number-pad"
        returnKeyType="done"
        transform={maskDate}
      />
      <AppCard className="py-2">
        <DataRow label={t.email} value={profile.email} />
        <AppText variant="detail" className="pb-3">
          {t.emailHint}
        </AppText>
      </AppCard>
      <AppButton text={texts.common.save} loading={isPending} onPress={() => void save()} />
    </Form>
  );
}
