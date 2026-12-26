import { Redirect } from 'expo-router';

import { useInitialRoute } from '@/auth';

export default function Index() {
  return <Redirect href={useInitialRoute()} />;
}
