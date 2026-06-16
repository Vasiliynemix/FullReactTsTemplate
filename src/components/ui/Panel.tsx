import Paper from '@mui/material/Paper';
import { styled } from '@mui/material/styles';

/**
 * Контентный блок-поверхность с фирменным акцентом: рамка только слева и снизу
 * (в focus-цвете divider) — как у карточек. Оборачивайте в него такие блоки
 * (таблицы, секции), чтобы стиль был единым. var() — чтобы цвет менялся с темой.
 */
export const Panel = styled(Paper)({
  borderLeft: '2px solid var(--mui-palette-divider)',
  borderBottom: '2px solid var(--mui-palette-divider)',
});
