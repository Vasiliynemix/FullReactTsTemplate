/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Базовый URL бэкенда (без /api/v1). По умолчанию http://localhost:8080. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
