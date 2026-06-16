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
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import ViewColumnIcon from '@mui/icons-material/ViewColumnOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { type ReactNode, useState } from 'react';

import { IosSwitch } from '../ui/IosSwitch';

export interface ColumnsButtonItem {
  key: string;
  header: ReactNode;
}

interface ColumnsButtonProps {
  /** Колонки в текущем порядке (включая скрытые). */
  items: ColumnsButtonItem[];
  hiddenKeys: Set<string>;
  onToggle: (key: string) => void;
  onReorder: (keys: string[]) => void;
  onReset: () => void;
  /** Есть ли сохранённые изменения (показывать «Сбросить»). */
  isCustomized: boolean;
}

function SortableRow({
  id,
  header,
  checked,
  onToggle,
}: {
  id: string;
  header: ReactNode;
  checked: boolean;
  onToggle: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <Box
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 0.5,
        py: 0.75,
        borderRadius: 1,
        bgcolor: isDragging ? 'action.selected' : 'transparent',
      }}
    >
      <Box
        component="span"
        {...attributes}
        {...listeners}
        sx={{
          display: 'inline-flex',
          cursor: 'grab',
          color: 'text.secondary',
          touchAction: 'none',
        }}
      >
        <DragIndicatorIcon fontSize="small" />
      </Box>
      <IosSwitch checked={checked} onChange={onToggle} />
      <Typography
        variant="body2"
        noWrap
        sx={{ userSelect: 'none', flexGrow: 1 }}
      >
        {header}
      </Typography>
    </Box>
  );
}

/** Кнопка управления колонками: порядок (drag) + видимость (чекбоксы) + сброс. */
export function ColumnsButton({
  items,
  hiddenKeys,
  onToggle,
  onReorder,
  onReset,
  isCustomized,
}: ColumnsButtonProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );
  const ids = items.map(item => item.key);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = ids.indexOf(String(active.id));
      const newIndex = ids.indexOf(String(over.id));
      onReorder(arrayMove(ids, oldIndex, newIndex));
    }
  };

  return (
    <>
      <Tooltip title="Колонки">
        <IconButton onClick={event => setAnchorEl(event.currentTarget)}>
          <ViewColumnIcon />
        </IconButton>
      </Tooltip>
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ p: 1, width: 260 }}>
          <Typography variant="subtitle2" sx={{ px: 1, py: 0.5 }}>
            Колонки
          </Typography>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
              {items.map(item => (
                <SortableRow
                  key={item.key}
                  id={item.key}
                  header={item.header}
                  checked={!hiddenKeys.has(item.key)}
                  onToggle={() => onToggle(item.key)}
                />
              ))}
            </SortableContext>
          </DndContext>
          {isCustomized && (
            <>
              <Divider sx={{ my: 1 }} />
              <Button size="small" fullWidth onClick={onReset}>
                Сбросить
              </Button>
            </>
          )}
        </Box>
      </Popover>
    </>
  );
}
