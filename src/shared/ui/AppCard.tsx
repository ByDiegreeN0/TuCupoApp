import { Card, type CardRootProps } from 'heroui-native/card';
import { cn } from 'heroui-native/utils';

/** The app's rounded container. */
export function AppCard({ className, ...rest }: CardRootProps) {
  return <Card {...rest} className={cn('rounded-3xl p-5', className)} />;
}
