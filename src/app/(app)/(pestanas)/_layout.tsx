import { Tabs } from 'expo-router/js-tabs';

import { usePermissions, usePestanaInicial } from '@/autenticacion';
import { textos } from '@/compartido/textos/es';
import {
  IconoClientes,
  IconoCuenta,
  IconoInicio,
  IconoPanel,
  IconoPreguntas,
  IconoServicios,
} from '@/compartido/ui/iconos';
import { IconoPestana } from '@/compartido/ui/IconoPestana';
import { useOpcionesPestanas } from '@/compartido/ui/useOpcionesNavegacion';

const opciones = (title: string, icono: typeof IconoPanel) => ({
  title,
  // Sin esto iOS lee la posición en inglés ("tab, 1 of 4").
  tabBarAccessibilityLabel: title,
  tabBarIcon: ({ focused }: { focused: boolean }) => (
    <IconoPestana icono={icono} activa={focused} />
  ),
});

const { pestanas: t } = textos;

export default function Pestanas() {
  const { puede } = usePermissions();
  const inicial = usePestanaInicial();
  return (
    <Tabs screenOptions={useOpcionesPestanas()}>
      <Tabs.Protected guard={puede('dashboard.read')} redirectTo={inicial}>
        <Tabs.Screen name="panel" options={opciones(t.panel, IconoPanel)} />
      </Tabs.Protected>
      <Tabs.Protected guard={puede('appointments.own.read')} redirectTo={inicial}>
        <Tabs.Screen name="inicio" options={opciones(t.inicio, IconoInicio)} />
      </Tabs.Protected>
      <Tabs.Protected guard={puede('clients.read')} redirectTo={inicial}>
        <Tabs.Screen name="clientes" options={opciones(t.clientes, IconoClientes)} />
      </Tabs.Protected>
      <Tabs.Protected guard={puede('services.read')} redirectTo={inicial}>
        <Tabs.Screen name="servicios" options={opciones(t.servicios, IconoServicios)} />
      </Tabs.Protected>
      <Tabs.Protected guard={puede('faq.read')} redirectTo={inicial}>
        <Tabs.Screen name="preguntas" options={opciones(t.preguntas, IconoPreguntas)} />
      </Tabs.Protected>
      <Tabs.Protected guard={puede('account.read')} redirectTo={inicial}>
        <Tabs.Screen name="cuenta" options={opciones(t.cuenta, IconoCuenta)} />
      </Tabs.Protected>
    </Tabs>
  );
}
