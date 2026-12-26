import { focusManager } from '@tanstack/react-query';

import { queryClient, whenSessionIsLost } from '@/shared/infrastructure/queryClient';

import { tokenStorage } from '../infrastructure/tokenStorage';
import { authService, permissionsService } from '../infrastructure/services';
import { createSession } from './session';

export const useSession = createSession({
  auth: authService,
  permissions: permissionsService,
  tokens: tokenStorage,
  // One person's data must never be visible to the next.
  onSignOut: () => queryClient.clear(),
});

whenSessionIsLost(() => {
  const { status, signOut } = useSession.getState();
  if (status === 'active') void signOut();
});

// Permissions may have changed while the app was in the background.
focusManager.subscribe((focused) => {
  if (focused) void useSession.getState().refresh();
});
