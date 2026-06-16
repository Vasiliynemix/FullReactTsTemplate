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
  horizontalListSortingStrategy,
  SortableContext,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { roleAtLeast } from '../../features/auth/roles';
import { useAuth } from '../../features/auth/useAuth';
import { useBottomNav } from './bottomNavContext';
import {
  allNavItems,
  defaultNavOrder,
  type NavItem,
  orderNavItems,
} from './navConfig';

/**
 * Перетаскиванием задаёт порядок пунктов нижнего меню. Раскладка горизонтальная —
 * как сам бар, чтобы порядок был сразу понятен. Показывает только пункты,
 * доступные роли пользователя; порядок сохраняется в localStorage (через контекст).
 */
export function NavOrderEditor() {
  const { user } = useAuth();
  const { order, setOrder } = useBottomNav();

  const canSee = (item: NavItem) =>
    !item.minRole || (!!user && roleAtLeast(user.role, item.minRole));
  const items = orderNavItems(allNavItems.filter(canSee), order);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const tos = items.map(item => item.to);
    const next = arrayMove(
      tos,
      tos.indexOf(active.id as string),
      tos.indexOf(over.id as string),
    );
    // Дописываем скрытые (по роли) пункты в конец, чтобы порядок был полным.
    const hidden = defaultNavOrder.filter(to => !next.includes(to));
    setOrder([...next, ...hidden]);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={items.map(item => item.to)}
        strategy={horizontalListSortingStrategy}
      >
        <Box
          sx={{
            display: 'flex',
            gap: 0.5,
            width: '100%',
            // Всегда влезает в строку: тайлы делят ширину поровну, без прокрутки.
          }}
        >
          {items.map(item => (
            <SortableNavTile key={item.to} item={item} />
          ))}
        </Box>
      </SortableContext>
    </DndContext>
  );
}

function SortableNavTile({ item }: { item: NavItem }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.to });

  return (
    <Box
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      sx={{
        // Делим ширину поровну, ужимаемся — без горизонтальной прокрутки.
        flex: '1 1 0',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.5,
        px: 0.25,
        py: 1,
        borderRadius: 1.5,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        color: 'text.secondary',
        cursor: 'grab',
        touchAction: 'none',
        userSelect: 'none',
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
        zIndex: isDragging ? 1 : undefined,
        boxShadow: isDragging ? 4 : 0,
        '&:active': { cursor: 'grabbing' },
      }}
    >
      {item.icon}
      <Typography
        variant="caption"
        sx={{
          fontWeight: 600,
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {item.short ?? item.label}
      </Typography>
    </Box>
  );
}
