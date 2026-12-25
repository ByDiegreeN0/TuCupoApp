import { Avatar } from 'heroui-native/avatar';

import { iniciales } from '@/compartido/utilidades/texto';

interface Props {
  nombre: string;
  foto: string | null;
  tamano?: 'md' | 'lg';
  className?: string;
}

export function AvatarPersona({ nombre, foto, tamano = 'md', className }: Props) {
  return (
    <Avatar size={tamano} alt={nombre} className={className}>
      {foto && <Avatar.Image source={{ uri: foto }} />}
      <Avatar.Fallback classNames={{ text: 'font-semibold text-foreground' }}>
        {iniciales(nombre)}
      </Avatar.Fallback>
    </Avatar>
  );
}
