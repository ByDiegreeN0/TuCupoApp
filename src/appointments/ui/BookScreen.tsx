import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { BackHandler, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

import { AppError, errorCodeOf } from '@/shared/domain/errors';
import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { ActionBar } from '@/shared/ui/ActionBar';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { AppButton } from '@/shared/ui/AppButton';
import { ErrorState } from '@/shared/ui/ErrorState';
import { FormTextField } from '@/shared/ui/FormTextField';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { Form } from '@/shared/ui/Form';
import { DURATION } from '@/shared/ui/motion';
import { Screen, useGoBack } from '@/shared/ui/Screen';
import { useNotices } from '@/shared/ui/useNotices';
import { ServicePicker, useService } from '@/services';

import { useBookAppointment } from '../application/mutations';
import { useBooking } from '../application/useBooking';
import { isServiceGone, STEPS } from '../domain/booking';
import { BookingSuccess } from './BookingSuccess';
import { BookingSummary } from './BookingSummary';
import { DayPicker } from './DayPicker';
import { TimePicker } from './TimePicker';

const { booking: t } = texts.appointments;

/** Android's back button goes back one step instead of losing the choices. */
function useAndroidBack(onBack: () => void) {
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        onBack();
        return true;
      });
      return () => subscription.remove();
    }, [onBack]),
  );
}

export function BookScreen() {
  const router = useRouter();
  const notices = useNotices();
  const exit = useGoBack();
  const { serviceId } = useLocalSearchParams<{ serviceId?: string }>();
  const [booking, dispatch] = useBooking(serviceId);
  const book = useBookAppointment();
  const service = useService(booking.serviceId ?? '');
  const { control, handleSubmit } = useForm({ defaultValues: { description: '' } });

  const { step } = booking;
  const stepNumber = STEPS.indexOf(step) + 1;
  const isFirst = step === 'service';
  const goBack = () => {
    if (book.isSuccess || isFirst) exit();
    else dispatch({ type: 'BACK' });
  };
  useAndroidBack(goBack);

  function confirm() {
    const { serviceId: chosen, start, description } = booking;
    if (!chosen || !start) return;
    book.mutate(
      { serviceId: chosen, start, description },
      {
        onError: (error) => {
          notices.error(error);
          const code = errorCodeOf(error);
          if (code === 'SCHEDULE_CONFLICT' || code === 'PAST_DATE') {
            dispatch({ type: 'TIME_TAKEN' });
          } else if (isServiceGone(code)) {
            dispatch({ type: 'SERVICE_GONE' });
          }
        },
      },
    );
  }

  if (book.data) {
    const { id } = book.data;
    return (
      <BookingSuccess
        appointment={book.data}
        onView={() => router.replace(routes.appointment(id))}
        onExit={() => router.dismissTo('/home')}
      />
    );
  }

  const serviceGone = (
    <ErrorState
      title={t.serviceGoneTitle}
      error={new AppError('SERVICE_INACTIVE')}
      actionText={t.chooseService}
      onRetry={() => dispatch({ type: 'SERVICE_GONE' })}
    />
  );
  // A link, or a list loaded a while ago, may lead to a service that is no longer offered.
  if (!isFirst && (service.data?.active === false || isServiceGone(errorCodeOf(service.error)))) {
    return (
      <Screen title={t.service} back={goBack}>
        {serviceGone}
      </Screen>
    );
  }

  return (
    <Screen title={t[step]} detail={t.step(stepNumber, STEPS.length)} back={goBack}>
      {/* The iOS gesture would close the whole wizard: it is only allowed on the first step. */}
      <Stack.Screen options={{ gestureEnabled: isFirst }} />
      <ProgressBar value={stepNumber / STEPS.length} />
      <Form key={step}>
        <Animated.View entering={FadeInRight.duration(DURATION.medium)}>
          {step === 'service' && (
            <ServicePicker
              value={booking.serviceId}
              onSelect={(selected) => dispatch({ type: 'SERVICE', serviceId: selected })}
            />
          )}
          {step === 'day' && (
            <DayPicker value={booking.day} onSelect={(day) => dispatch({ type: 'DAY', day })} />
          )}
          {step === 'time' && (
            <TimePicker
              day={booking.day}
              serviceId={booking.serviceId}
              value={booking.start}
              onSelect={(start) => dispatch({ type: 'TIME', start })}
              serviceGone={serviceGone}
              emptyAction={
                <AppButton
                  text={t.changeDay}
                  variant="secondary"
                  onPress={() => dispatch({ type: 'BACK' })}
                />
              }
            />
          )}
          {step === 'description' && (
            <FormTextField
              control={control}
              name="description"
              label={t.descriptionLabel}
              placeholder={t.descriptionPlaceholder}
              maxLength={300}
              multiline
            />
          )}
          {step === 'summary' && <Summary {...booking} />}
        </Animated.View>
      </Form>
      {step === 'description' && (
        <ActionBar atEdge aboveKeyboard>
          <AppButton
            text={t.continue}
            onPress={() =>
              void handleSubmit(({ description }) =>
                dispatch({ type: 'DESCRIPTION', description }),
              )()
            }
          />
        </ActionBar>
      )}
      {step === 'summary' && (
        <ActionBar atEdge aboveKeyboard>
          <AppButton text={t.confirm} onPress={confirm} loading={book.isPending} />
        </ActionBar>
      )}
    </Screen>
  );
}

function Summary({
  serviceId = '',
  start = '',
  description,
}: {
  serviceId?: string;
  start?: string;
  description: string;
}) {
  return (
    <QueryState query={useService(serviceId)} skeleton={<CardsSkeleton count={1} height="h-96" />}>
      {(service) => (
        <View>
          <BookingSummary service={service} start={start} description={description} />
        </View>
      )}
    </QueryState>
  );
}
