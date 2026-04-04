import { useCallback, useState } from 'react';

const DEEPSEEK_CHAT_URL = 'https://api.deepseek.com/v1/chat/completions';
/** 生产环境默认走同源代理（Vercel `api/deepseek`），避免浏览器直连 CORS 与漏配 VITE_ 构建变量 */
const PROXY_PATH = '/api/deepseek';
const MODEL = 'deepseek-chat';
/** AI 详批正文最大字数（含标点） */
export const AI_INTERPRETATION_MAX_CHARS = 500;

function useServerProxy(): boolean {
  if (import.meta.env.VITE_DISABLE_DEEPSEEK_PROXY === 'true') return false;
  return import.meta.env.PROD === true;
}

/** 未配置 key / 网络失败 / 解析失败时的兜底文案 */
export const AI_INTERPRETATION_FALLBACK =
  '当前无法连接 AI 服务（未配置密钥或网络异常）。请先以页面上的规则大势与各乡【原批】为准，稍后再试。';

export interface AIInterpretationInput {
  question: string;
  /** 由排盘侧预提取的重点提示（白话短句），不传完整 pan */
  focus: string[];
  /** 压缩后的盘面摘要（如 buildPanSummary） */
  summary: string;
}

/** 去掉模型偶发的 Markdown 加粗标记，避免页面上出现 ** 字符 */
export function stripAiMarkdownDecorators(raw: string): string {
  let s = raw.trim();
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
  s = s.replace(/\*\*/g, '');
  return s.trim();
}

function getApiKey(): string | undefined {
  const k = import.meta.env.VITE_DEEPSEEK_API_KEY;
  return typeof k === 'string' && k.trim().length > 0 ? k.trim() : undefined;
}

function buildUserPrompt(input: AIInterpretationInput): string {
  const question = input.question.trim() || '（空）';
  const focus =
    input.focus.length > 0
      ? input.focus.map((s) => s.trim()).filter(Boolean).join('\n')
      : '（暂无）';
  const summary = (input.summary || '').trim() || '（暂无）';

  return [
    '你是一位熟悉五兆卜法的占卜师、解读者。',
    '',
    '请根据提供的信息进行分析，不需要严格推导结论，',
    '重点是让普通人能听懂，并获得一些判断方向。',
    '',
    '【用户问题】',
    question,
    '',
    '【重点提示】',
    focus,
    '',
    '【盘面摘要】',
    summary,
    '',
    '请输出：',
    '',
    '1. 整体来看，这件事更偏向怎样的发展（用“倾向于…”表达）',
    '2. 当前最值得注意的点（1-2个）',
    '3. 可能出现的情况（用生活化表达）',
    '4. 建议（自然表达，不要命令式）',
    '',
    '要求：',
    '',
    '- 用白话中文',
    '- 不要使用术语（如进鬼、六亲等）',
    '- 不要下绝对结论',
    '- 允许适度模糊，但要有方向',
    '- 全文控制在约500字以内',
    '- 不要使用 Markdown（不要用 ** 星号加粗、不要用 # 标题符号）'
  ].join('\n');
}

type DeepSeekChatResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
};

/**
 * 与 `fetchDeepSeekInterpretation` 相同，参数拆分为 question / focus / summary。
 */
export async function aiInterpretation(
  question: string,
  focus: string[],
  summary: string,
  options?: { onLoading?: (loading: boolean) => void; signal?: AbortSignal }
): Promise<string> {
  return fetchDeepSeekInterpretation({ question, focus, summary }, options);
}

/**
 * 调用 DeepSeek Chat API；失败时返回 `AI_INTERPRETATION_FALLBACK`。
 * 不包含完整 pan，仅传 question + focus + summary。
 */
export async function fetchDeepSeekInterpretation(
  input: AIInterpretationInput,
  options?: { onLoading?: (loading: boolean) => void; signal?: AbortSignal }
): Promise<string> {
  const onLoading = options?.onLoading;
  const proxy = useServerProxy();
  const key = getApiKey();
  if (!proxy && !key) {
    return AI_INTERPRETATION_FALLBACK;
  }

  try {
    onLoading?.(true);
    const userContent = buildUserPrompt(input);

    const url = proxy ? PROXY_PATH : DEEPSEEK_CHAT_URL;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (!proxy && key) {
      headers.Authorization = `Bearer ${key}`;
    }

    const res = await fetch(url, {
      method: 'POST',
      headers,
      signal: options?.signal,
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content:
              '你是熟悉五兆卜法的占卜师与解读者。只根据用户给出的问题、重点与摘要作答，用普通人能听懂的白话，不引入八字、六爻、星座等其他体系；不臆造未提供的信息。输出纯中文白话，不要使用 Markdown 或 ** 加粗等符号。'
          },
          { role: 'user', content: userContent }
        ],
        temperature: 0.4,
        max_tokens: 600
      })
    });

    let json: DeepSeekChatResponse;
    try {
      json = (await res.json()) as DeepSeekChatResponse;
    } catch {
      console.error('[DeepSeek] response is not JSON (check /api/deepseek on Vercel)', res.status);
      return AI_INTERPRETATION_FALLBACK;
    }
    if (!res.ok) {
      console.error('[DeepSeek]', res.status, json?.error?.message ?? json);
      return AI_INTERPRETATION_FALLBACK;
    }

    const raw = json.choices?.[0]?.message?.content?.trim();
    if (!raw) {
      return AI_INTERPRETATION_FALLBACK;
    }
    const text = stripAiMarkdownDecorators(raw);
    return text.length > AI_INTERPRETATION_MAX_CHARS ? text.slice(0, AI_INTERPRETATION_MAX_CHARS) : text;
  } catch (e) {
    console.error('[DeepSeek] fetch failed', e);
    return AI_INTERPRETATION_FALLBACK;
  } finally {
    onLoading?.(false);
  }
}

export function useDeepSeekInterpretation() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (input: AIInterpretationInput) => {
    setError(null);
    const text = await fetchDeepSeekInterpretation(input, {
      onLoading: setLoading
    });
    if (text === AI_INTERPRETATION_FALLBACK) {
      if (!useServerProxy() && !getApiKey()) {
        setError('未配置 VITE_DEEPSEEK_API_KEY');
      } else if (useServerProxy()) {
        setError('请检查 Vercel 环境变量 DEEPSEEK_API_KEY 是否已配置并重新部署');
      }
    }
    return text;
  }, []);

  return { loading, error, run };
}
