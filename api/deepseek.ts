export const config = {
  runtime: 'edge'
};

const UPSTREAM = 'https://api.deepseek.com/v1/chat/completions';

/**
 * Edge Function：标准 Request/Response，避免 Node Serverless 对 body 解析差异。
 * 环境变量：在 Vercel 配置 DEEPSEEK_API_KEY（勿加 VITE_）。
 */
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const key = process.env.DEEPSEEK_API_KEY?.trim();
  if (!key) {
    console.error('[api/deepseek] DEEPSEEK_API_KEY missing');
    return new Response(JSON.stringify({ error: 'AI proxy not configured', choices: [] }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  if (!body || typeof body !== 'object') {
    return new Response(JSON.stringify({ error: 'Invalid body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const model = (body as { model?: string }).model;
  if (model !== 'deepseek-chat') {
    return new Response(JSON.stringify({ error: 'Invalid model' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const upstream = await fetch(UPSTREAM, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`
      },
      body: JSON.stringify(body)
    });

    const json = await upstream.json();
    return new Response(JSON.stringify(json), {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (e) {
    console.error('[api/deepseek] upstream error', e);
    return new Response(JSON.stringify({ error: 'Upstream failed', choices: [] }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
