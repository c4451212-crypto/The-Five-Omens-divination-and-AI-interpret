/// <reference types="vite/client" />

/** Vite `define`：Vercel 构建时为短 commit，本地为 `local` */
declare const __APP_BUILD__: string;

interface ImportMetaEnv {
  readonly VITE_DEEPSEEK_API_KEY?: string;
  /** 设为 true 时，生产环境也强制浏览器直连 API（无 Vercel 代理时用） */
  readonly VITE_DISABLE_DEEPSEEK_PROXY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

