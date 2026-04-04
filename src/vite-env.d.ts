/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEEPSEEK_API_KEY?: string;
  /** 设为 true 时，生产环境也强制浏览器直连 API（无 Vercel 代理时用） */
  readonly VITE_DISABLE_DEEPSEEK_PROXY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

