import { SearchField } from 'heroui-native/search-field';

import { textos } from '@/compartido/textos/es';

import { BORDE_CAMPO } from './CampoTexto';

interface Props {
  valor: string;
  alCambiar: (valor: string) => void;
  /** Explica qué se puede buscar. Es a la vez la etiqueta accesible. */
  ayuda: string;
}

export function CampoBusqueda({ valor, alCambiar, ayuda }: Props) {
  return (
    <SearchField value={valor} onChange={alCambiar}>
      <SearchField.Group>
        <SearchField.SearchIcon iconProps={{ size: 18 }} />
        <SearchField.Input
          placeholder={ayuda}
          accessibilityLabel={ayuda}
          autoCorrect={false}
          autoCapitalize="none"
          className={BORDE_CAMPO}
        />
        <SearchField.ClearButton hitSlop={12} accessibilityLabel={textos.comunes.limpiarBusqueda} />
      </SearchField.Group>
    </SearchField>
  );
}
