import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { densityOptions } from '../../theme/density';
import { useDensity } from '../../theme/useDensity';

/**
 * Выбор плотности интерфейса (Компактно / Обычно / Просторно). Перекрывает тему:
 * меняет паддинги (spacing) и базовый размер шрифта.
 */
export function DensityPicker() {
  const { densityId, setDensityId } = useDensity();

  return (
    <ToggleButtonGroup
      exclusive
      color="primary"
      value={densityId}
      onChange={(_, next) => next && setDensityId(next)}
      // Никогда не переносим и не режем текст: кнопки по содержимому в одну
      // строку; если не влезает — горизонтальный свайп (полосу прокрутки прячем).
      sx={{
        flexWrap: 'nowrap',
        maxWidth: '100%',
        overflowX: 'auto',
        justifyContent: { sm: 'flex-end' },
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      {densityOptions.map(option => (
        <ToggleButton
          key={option.id}
          value={option.id}
          sx={{
            flexShrink: 0,
            whiteSpace: 'nowrap',
            px: { xs: 1.25, sm: 2.5 },
          }}
        >
          {option.name}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
