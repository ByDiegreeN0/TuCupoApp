import { useToast } from 'heroui-native/toast';

import { codigoDeError } from '@/compartido/dominio/errores';
import { mensajeDeError } from '@/compartido/textos/es';

/** Mensajes breves que confirman una acción o explican por qué no se pudo. */
export function useAvisos() {
  const { toast } = useToast();
  return {
    exito: (mensaje: string) => toast.show({ variant: 'success', label: mensaje }),
    error: (error: unknown) =>
      toast.show({ variant: 'danger', label: mensajeDeError(codigoDeError(error)) }),
  };
}
