import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/**
 * Логотип приложения: значок (виден всегда, в том числе в свёрнутом сайдбаре) +
 * название с классом `app-brand`, которое исчезает при сворачивании панели.
 */
export function Logo() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
      <Box
        sx={{
          width: 32,
          height: 32,
          flexShrink: 0,
          borderRadius: 1.5,
          display: 'grid',
          placeItems: 'center',
          color: 'primary.contrastText',
          background: theme =>
            `linear-gradient(135deg, ${theme.palette.primary.light}, ${theme.palette.primary.dark})`,
        }}
      >
        <BoltRoundedIcon fontSize="small" />
      </Box>
      <Typography
        variant="h6"
        noWrap
        className="app-brand"
        sx={{ ml: 1.5, fontWeight: 800 }}
      >
        MyApp
      </Typography>
    </Box>
  );
}
