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
        component="img"
        src="/app-logo.jpg"
        alt="TEBE-TEBE BOOST"
        sx={{
          width: 32,
          height: 32,
          flexShrink: 0,
          borderRadius: 1.5,
          objectFit: 'cover',
        }}
      />
      <Typography
        variant="h6"
        noWrap
        className="app-brand"
        sx={{ ml: 1.5, fontWeight: 800 }}
      >
        TEBE-TEBE BOOST
      </Typography>
    </Box>
  );
}
