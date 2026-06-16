import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { radiusOptions } from '../../theme/radius';
import { useRadius } from '../../theme/useRadius';

/**
 * Выбор скругления углов (Как в теме / Малое / Среднее / Большое). Перекрывает
 * скругление темы.
 */
export function RadiusPicker() {
  const { radiusId, setRadiusId } = useRadius();

  return (
    <ToggleButtonGroup
      exclusive
      color="primary"
      value={radiusId}
      onChange={(_, next) => next && setRadiusId(next)}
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
      {radiusOptions.map(option => (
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
