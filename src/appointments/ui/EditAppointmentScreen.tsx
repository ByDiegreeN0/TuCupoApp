import { useLocalSearchParams } from 'expo-router';
import { useReducer } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { toDayKey, formatTime } from '@/shared/utils/dates';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { FormTextField } from '@/shared/ui/FormTextField';
import { DetailSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Form } from '@/shared/ui/Form';
import { OptionRow } from '@/shared/ui/OptionRow';
import { Screen, useGoBack } from '@/shared/ui/Screen';
import { AppText } from '@/shared/ui/AppText';
import { useNotices } from '@/shared/ui/useNotices';
import { AppError } from '@/shared/domain/errors';
import { useServices, type Service } from '@/services';

import { useEditAppointment } from '../application/mutations';
import { useAppointment } from '../application/queries';
import type { AppointmentWithDetails } from '../domain/appointment';
import { canBeModified } from '../domain/rules';
import { bookingReducer } from '../domain/booking';
import { DayPicker } from './DayPicker';
import { TimePicker } from './TimePicker';

const { editing: t, booking: r } = texts.appointments;

export function EditAppointmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const goBack = useGoBack();
  return (
    <Screen title={t.title} back>
      <QueryState query={useAppointment(id)} skeleton={<DetailSkeleton />}>
        {(appointment) =>
          canBeModified(appointment) ? (
            <AppointmentForm appointment={appointment} />
          ) : (
            <ErrorState
              title={t.closed}
              error={new AppError('APPOINTMENT_NOT_PENDING')}
              actionText={texts.common.goBack}
              onRetry={goBack}
            />
          )
        }
      </QueryState>
    </Screen>
  );
}

function AppointmentForm({ appointment }: { appointment: AppointmentWithDetails }) {
  const notices = useNotices();
  const goBack = useGoBack();
  const { mutate, isPending } = useEditAppointment(appointment.id);
  const { control, handleSubmit } = useForm({
    defaultValues: { description: appointment.description },
  });
  // Same rules as when booking: another service or day requires choosing the time again.
  const [{ serviceId, day, start }, dispatch] = useReducer(bookingReducer, {
    step: 'summary',
    serviceId: appointment.serviceId,
    day: toDayKey(appointment.start),
    start: appointment.start,
    description: appointment.description,
  });

  const save = handleSubmit(({ description }) =>
    mutate(
      { serviceId, start, description },
      {
        onSuccess: () => {
          notices.success(t.done);
          goBack();
        },
        onError: notices.error,
      },
    ),
  );

  return (
    <>
      <Form hasActionBar>
        <Section title={t.service}>
          <QueryState query={useServices()} skeleton={<View className="h-12" />}>
            {(services) => (
              <OptionRow
                label={t.service}
                atEdge
                options={serviceOptions(appointment, services)}
                value={serviceId ?? ''}
                onChange={(selected) => dispatch({ type: 'SERVICE', serviceId: selected })}
              />
            )}
          </QueryState>
          {serviceId !== appointment.serviceId && (
            <AppText variant="detail">{t.priceNotice}</AppText>
          )}
        </Section>
        <Section title={t.day}>
          <DayPicker
            value={day}
            onSelect={(selected) => dispatch({ type: 'DAY', day: selected })}
          />
        </Section>
        <Section title={t.time}>
          {start === appointment.start && (
            <AppText className="text-muted">{t.currentTime(formatTime(start))}</AppText>
          )}
          <TimePicker
            day={day}
            serviceId={serviceId}
            excludeAppointmentId={appointment.id}
            value={start}
            onSelect={(selected) => dispatch({ type: 'TIME', start: selected })}
          />
        </Section>
        <FormTextField
          control={control}
          name="description"
          label={r.descriptionLabel}
          maxLength={300}
          multiline
        />
      </Form>
      <ActionBar atEdge aboveKeyboard>
        <AppButton
          text={texts.common.save}
          loading={isPending}
          disabled={!start}
          onPress={() => void save()}
        />
      </ActionBar>
    </>
  );
}

/** The appointment's service goes first, so it is seen right away, and is listed even if inactive. */
function serviceOptions({ service }: AppointmentWithDetails, activeServices: Service[]) {
  const others = activeServices.filter(({ id }) => id !== service.id);
  return [service, ...others].map(({ id, name }) => ({ value: id, text: name }));
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <AppText variant="section">{title}</AppText>
      {children}
    </View>
  );
}
