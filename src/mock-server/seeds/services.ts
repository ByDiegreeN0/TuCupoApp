import { Image, type ImageRequireSource } from 'react-native';

import type { Service } from '@/services/domain/service';

const uri = (resource: ImageRequireSource) => Image.resolveAssetSource(resource)?.uri ?? null;

// Metro bundles local images through require.
export const createBarbershopServices = (): Service[] => [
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

/** Without images, to see how a service looks when it has none. */
export const createSpaServices = (): Service[] => [
  {
    id: 'spa-service-1',
    name: 'Masaje relajante',
    description: 'Cuerpo completo, con aceites tibios y presión suave.',
    image: null,
    duration: 60,
    price: 120000,
    active: true,
  },
  {
    id: 'spa-service-2',
    name: 'Limpieza facial',
    description: 'Limpieza profunda, exfoliación e hidratación según tu tipo de piel.',
    image: null,
    duration: 60,
    price: 90000,
    active: true,
  },
  {
    id: 'spa-service-3',
    name: 'Manicure',
    description: 'Limado, cutícula y esmaltado tradicional.',
    image: null,
    duration: 45,
    price: 35000,
    active: true,
  },
  {
    id: 'spa-service-4',
    name: 'Piedras calientes',
    description: 'Masaje de espalda y piernas con piedras volcánicas.',
    image: null,
    duration: 90,
    price: 160000,
    active: true,
  },
];
