import { Image, type ImageRequireSource } from 'react-native';

import type { Servicio } from '@/servicios/dominio/servicio';

const uri = (recurso: ImageRequireSource) => Image.resolveAssetSource(recurso)?.uri ?? null;

// Metro empaqueta las imágenes locales a través de require.
export const crearServicios = (): Servicio[] => [
  {
    id: 'servicio-1',
    nombre: 'Corte clásico',
    descripcion:
      'Corte a tijera o máquina, lavado y peinado. Incluye asesoría según tu tipo de rostro.',
    imagen: uri(require('@/assets/images/servicios/corte-clasico.png')),
    duracion: 45,
    precio: 35000,
    activo: true,
  },
  {
    id: 'servicio-2',
    nombre: 'Corte y barba',
    descripcion: 'Corte completo más perfilado de barba con toalla caliente y aceite hidratante.',
    imagen: uri(require('@/assets/images/servicios/corte-barba.png')),
    duracion: 60,
    precio: 52000,
    activo: true,
  },
  {
    id: 'servicio-3',
    nombre: 'Afeitado con navaja',
    descripcion: 'Afeitado tradicional a navaja, con espuma tibia y bálsamo para después.',
    imagen: uri(require('@/assets/images/servicios/afeitado.png')),
    duracion: 30,
    precio: 28000,
    activo: true,
  },
  {
    id: 'servicio-4',
    nombre: 'Perfilado de cejas',
    descripcion: 'Limpieza y perfilado con navaja o hilo, respetando la forma natural.',
    imagen: uri(require('@/assets/images/servicios/cejas.png')),
    duracion: 30,
    precio: 15000,
    activo: true,
  },
  {
    id: 'servicio-5',
    nombre: 'Color',
    descripcion: 'Tinte completo o cobertura de canas. Incluye prueba de sensibilidad y lavado.',
    imagen: uri(require('@/assets/images/servicios/color.png')),
    duracion: 90,
    precio: 95000,
    activo: true,
  },
  {
    id: 'servicio-6',
    nombre: 'Corte infantil',
    descripcion: 'Para menores de 10 años. Sin afán y con silla especial.',
    imagen: uri(require('@/assets/images/servicios/infantil.png')),
    duracion: 30,
    precio: 25000,
    activo: true,
  },
];
