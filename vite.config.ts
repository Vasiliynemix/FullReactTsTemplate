import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Цель прокси для «Встроенной страницы»: сайт, который запрещает iframe или
  // ломается в кросс-доменном контексте, грузим через наш origin (он становится
  // «первой стороной»). Задаётся в .env как VITE_EMBED_PROXY_TARGET=https://...
  const embedTarget = env.VITE_EMBED_PROXY_TARGET;
  const embedProxy = embedTarget
    ? {
        // Документ страницы: /embed-proxy/<path> → <target>/<path>
        '/embed-proxy': {
          target: embedTarget,
          changeOrigin: true,
          secure: false,
          rewrite: (path: string) => path.replace(/^\/embed-proxy/, ''),
        },
        // Ассеты страницы лежат по абсолютным путям (/assets, /geo) — их тоже
        // проксируем на цель (в dev админка эти пути не использует).
        '/assets': { target: embedTarget, changeOrigin: true, secure: false },
        '/geo': { target: embedTarget, changeOrigin: true, secure: false },
      }
    : undefined;

  return {
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    // Админка крутится на 8081 (бэкенд — 8080); strictPort, чтобы не «уползать»
    // на другой порт, если 8081 занят (иначе CORS на бэке не совпадёт).
    // allowedHosts: '.ngrok-free.app' разрешает доступ через ngrok-туннель
    // (ведущая точка = любой поддомен). Для своего домена добавь его сюда же.
    server: {
      port: 8081,
      strictPort: true,
      allowedHosts: ['.ngrok-free.app'],
      proxy: embedProxy,
    },
  };
});
