import { Redirect } from 'expo-router';

import { useRutaInicial } from '@/autenticacion';

export default function Entrada() {
  return <Redirect href={useRutaInicial()} />;
}
