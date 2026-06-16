import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';

import { useLocalStorageState } from '../../hooks/useLocalStorageState';
import { type ThemePreset, themePresets } from '../../theme/presets';
import { useThemePreset } from '../../theme/useThemePreset';

/**
 * Сетка карточек-пресетов темы. Клик меняет тему (сохраняется в localStorage),
 * карточки можно перетаскивать (drag-and-drop) — порядок тоже сохраняется.
 */
export function ThemePresetPicker() {
  const { presetId, setPresetId } = useThemePreset();
  // Пользовательский порядок тем (ids). Новые темы, которых нет в сохранённом
  // порядке, добавляем в конец; неизвестные id игнорируем.
  const [order, setOrder] = useLocalStorageState<string[]>(
    'theme:preset-order',
    themePresets.map(p => p.id),
  );

  const ordered = useMemo<ThemePreset[]>(() => {
    const byId = new Map(themePresets.map(p => [p.id, p]));
    const seen = new Set<string>();
    const list: ThemePreset[] = [];
    for (const id of order) {
      const preset = byId.get(id);
      if (preset && !seen.has(id)) {
        list.push(preset);
        seen.add(id);
      }
    }
    for (const preset of themePresets) {
      if (!seen.has(preset.id)) list.push(preset);
    }
    return list;
  }, [order]);

  // Небольшой порог активации — обычный клик по карточке остаётся выбором.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const ids = ordered.map(p => p.id);
    setOrder(
      arrayMove(
        ids,
        ids.indexOf(active.id as string),
        ids.indexOf(over.id as string),
      ),
    );
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={ordered.map(p => p.id)}
        strategy={rectSortingStrategy}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: '1fr 1fr',
              md: 'repeat(5, 1fr)',
            },
            gap: 2,
          }}
        >
          {ordered.map(preset => (
            <SortablePresetCard
              key={preset.id}
              preset={preset}
              selected={preset.id === presetId}
              onSelect={() => setPresetId(preset.id)}
            />
          ))}
        </Box>
      </SortableContext>
    </DndContext>
  );
}

function SortablePresetCard({
  preset,
  selected,
  onSelect,
}: {
  preset: ThemePreset;
  selected: boolean;
  onSelect: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: preset.id });
  const [primary, secondary] = preset.preview;

  return (
    <Card
      ref={setNodeRef}
      variant="outlined"
      sx={{
        borderColor: selected ? 'primary.main' : 'divider',
        borderWidth: selected ? 2 : 1,
        position: 'relative',
        // Одинаковая высота карточек в ряду (grid тянет ячейку) + flex-колонка,
        // чтобы кружки прижать к низу.
        height: '100%',
        display: 'flex',
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
        zIndex: isDragging ? 1 : undefined,
      }}
    >
      {/* Ручка перетаскивания — отдельно от области выбора, чтобы клик выбирал. */}
      <Box
        {...attributes}
        {...listeners}
        aria-label="Перетащить"
        sx={{
          position: 'absolute',
          top: 6,
          left: 6,
          zIndex: 2,
          display: 'flex',
          color: 'text.disabled',
          cursor: 'grab',
          touchAction: 'none',
          '&:active': { cursor: 'grabbing' },
        }}
      >
        <DragIndicatorIcon fontSize="small" />
      </Box>

      <CardActionArea
        onClick={onSelect}
        sx={{
          p: 2,
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
        }}
      >
        {selected && (
          <CheckCircleIcon
            color="primary"
            sx={{ position: 'absolute', top: 8, right: 8 }}
          />
        )}
        {/* Диагональная заливка primary/secondary как превью характера темы. */}
        <Box
          sx={{
            height: 26,
            borderRadius: 1.5,
            mb: 1.5,
            background: `linear-gradient(135deg, ${primary} 0%, ${primary} 55%, ${secondary} 55%, ${secondary} 100%)`,
          }}
        />
        <Typography variant="subtitle1" sx={{ fontWeight: 700, pl: 3 }}>
          {preset.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {preset.description}
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ mt: 'auto', pt: 1.5 }}>
          {preset.preview.map(color => (
            <Box
              key={color}
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                bgcolor: color,
                border: '1px solid',
                borderColor: 'divider',
              }}
            />
          ))}
        </Stack>
      </CardActionArea>
    </Card>
  );
}
