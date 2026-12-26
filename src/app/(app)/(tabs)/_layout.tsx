import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';

import { usePermissions, useInitialTab } from '@/auth';
import { texts } from '@/shared/texts/es';
import {
  ClientsIcon,
  AccountIcon,
  HomeIcon,
  DashboardIcon,
  FaqIcon,
  ServicesIcon,
} from '@/shared/ui/icons';
import { TabIcon } from '@/shared/ui/TabIcon';
import { TabLabel } from '@/shared/ui/TabLabel';
import { useTabsOptions } from '@/shared/ui/useNavigationOptions';

const options = (title: string, icon: typeof DashboardIcon) => ({
  title,
  // Without this, iOS reads the position in English ("tab, 1 of 4").
  tabBarAccessibilityLabel: title,
  tabBarLabel: ({ color }: { color: ColorValue }) => <TabLabel color={color}>{title}</TabLabel>,
  tabBarIcon: ({ focused }: { focused: boolean }) => <TabIcon icon={icon} active={focused} />,
});

const { tabs: t } = texts;

/*
 * After a blocked link, or when going back from a direct link, Expo Router opens the tab
 * with the shortest file name. Keep every other client tab longer than "home".
 * src/app-routes.test.tsx checks it.
 */
export default function TabsLayout() {
  const { can } = usePermissions();
  const initial = useInitialTab();
  return (
    <Tabs screenOptions={useTabsOptions()}>
      <Tabs.Protected guard={can('dashboard.read')} redirectTo={initial}>
        <Tabs.Screen name="dashboard" options={options(t.dashboard, DashboardIcon)} />
      </Tabs.Protected>
      <Tabs.Protected guard={can('appointments.own.read')} redirectTo={initial}>
        <Tabs.Screen name="home" options={options(t.home, HomeIcon)} />
      </Tabs.Protected>
      <Tabs.Protected guard={can('clients.read')} redirectTo={initial}>
        <Tabs.Screen name="clients" options={options(t.clients, ClientsIcon)} />
      </Tabs.Protected>
      <Tabs.Protected guard={can('services.read')} redirectTo={initial}>
        <Tabs.Screen name="services" options={options(t.services, ServicesIcon)} />
      </Tabs.Protected>
      <Tabs.Protected guard={can('faq.read')} redirectTo={initial}>
        <Tabs.Screen name="questions" options={options(t.faq, FaqIcon)} />
      </Tabs.Protected>
      <Tabs.Protected guard={can('account.read')} redirectTo={initial}>
        <Tabs.Screen name="account" options={options(t.account, AccountIcon)} />
      </Tabs.Protected>
    </Tabs>
  );
}
