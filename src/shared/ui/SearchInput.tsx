import { SearchField } from 'heroui-native/search-field';

import { texts } from '@/shared/texts/es';

import { FIELD_BORDER } from './FormTextField';

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** Explains what can be searched. It is also the accessible label. */
  hint: string;
}

export function SearchInput({ value, onChange, hint }: Props) {
  return (
    <SearchField value={value} onChange={onChange}>
      <SearchField.Group>
        <SearchField.SearchIcon iconProps={{ size: 18 }} />
        <SearchField.Input
          placeholder={hint}
          accessibilityLabel={hint}
          autoCorrect={false}
          autoCapitalize="none"
          className={FIELD_BORDER}
        />
        <SearchField.ClearButton hitSlop={12} accessibilityLabel={texts.common.clearSearch} />
      </SearchField.Group>
    </SearchField>
  );
}
