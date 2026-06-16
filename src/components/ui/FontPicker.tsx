import Autocomplete from '@mui/material/Autocomplete';
import type { Theme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import useMediaQuery from '@mui/material/useMediaQuery';

import { fontOptions } from '../../theme/fonts';
import { useFontFamily } from '../../theme/useFontFamily';

/**
 * Выбор шрифта приложения (перекрывает шрифт темы). Большой список с поиском и
 * группами; выбранный Google-шрифт подгружается автоматически (FontProvider).
 */
export function FontPicker() {
  const { fontId, setFontId } = useFontFamily();
  const value = fontOptions.find(f => f.id === fontId) ?? fontOptions[0];
  // На мобиле поле readOnly — список открывается тапом, но экранная клавиатура
  // не вылезает (выбор скроллом). На десктопе оставляем поиск по вводу.
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm'),
  );

  return (
    <Autocomplete
      options={fontOptions}
      value={value}
      onChange={(_, next) => next && setFontId(next.id)}
      getOptionLabel={option => option.name}
      groupBy={option => option.category}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      disableClearable
      renderInput={params => (
        <TextField
          {...params}
          label="Шрифт"
          slotProps={{
            ...params.slotProps,
            // readOnly на нативном input — на мобиле не вызывает клавиатуру.
            htmlInput: {
              ...params.slotProps?.htmlInput,
              readOnly: isMobile,
            },
          }}
        />
      )}
      renderOption={({ key, ...props }, option) => (
        <li
          key={key}
          {...props}
          style={{ fontFamily: option.stack || undefined }}
        >
          {option.name}
        </li>
      )}
      sx={{
        width: '100%',
        maxWidth: 420,
        // На мобиле поле readOnly — не выделяем текст при тапе.
        ...(isMobile && { '& input': { userSelect: 'none' } }),
      }}
    />
  );
}
