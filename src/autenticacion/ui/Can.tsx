import type { PropsWithChildren, ReactNode } from 'react';

import { usePermissions } from '../aplicacion/usePermissions';
import type { Permiso } from '../dominio/permisos';

interface Props extends PropsWithChildren {
  /** Uno, o varios si cualquiera de ellos basta. */
  permission: Permiso | Permiso[];
  /** Qué mostrar sin permiso. Por defecto, nada. */
  fallback?: ReactNode;
}

export function Can({ permission, fallback = null, children }: Props) {
  const { puedeAlguno } = usePermissions();
  const permisos = Array.isArray(permission) ? permission : [permission];
  return <>{puedeAlguno(...permisos) ? children : fallback}</>;
}
