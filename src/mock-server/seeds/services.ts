import { Image, type ImageRequireSource } from 'react-native';

import type { Service } from '@/services/domain/service';

const uri = (resource: ImageRequireSource) => Image.resolveAssetSource(resource)?.uri ?? null;

// Metro bundles local images through require.
export const createServices = (): Service[] => [
  {
    id: 'service-1',
    name: 'Corte clásico',
    description:
      'Corte a tijera o máquina, lavado y peinado. Incluye asesoría según tu tipo de rostro.',
    image: uri(require('@/assets/images/services/classic-cut.png')),
    duration: 45,
    price: 35000,
    active: true,
  },
  {
    id: 'servicio-2',
    name: 'Corte y barba',
    description: 'Corte completo más perfilado de barba con toalla caliente y aceite hidratante.',
    image: uri(require('@/assets/images/services/beard-trim.png')),
    duration: 60,
    price: 52000,
    active: true,
  },
  {
    id: 'servicio-3',
    name: 'Afeitado con navaja',
    description: 'Afeitado tradicional a navaja, con espuma tibia y bálsamo para después.',
    image: uri(require('@/assets/images/services/shave.png')),
    duration: 30,
    price: 28000,
    active: true,
  },
  {
    id: 'servicio-4',
    name: 'Perfilado de cejas',
    description: 'Limpieza y perfilado con navaja o hilo, respetando la forma natural.',
    image: uri(require('@/assets/images/services/eyebrows.png')),
    duration: 30,
    price: 15000,
    active: true,
  },
  {
    id: 'servicio-5',
    name: 'Color',
    description: 'Tinte completo o cobertura de canas. Incluye prueba de sensibilidad y lavado.',
    image: uri(require('@/assets/images/services/color.png')),
    duration: 90,
    price: 95000,
    active: true,
  },
  {
    id: 'servicio-6',
    name: 'Corte infantil',
    description: 'Para menores de 10 años. Sin afán y con silla especial.',
    image: uri(require('@/assets/images/services/kids-cut.png')),
    duration: 30,
    price: 25000,
    active: true,
  },
];
