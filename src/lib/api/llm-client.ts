import type { ProtocolType } from '@/types';

export interface LLMCallParams {
  protocol: ProtocolType;
  baseUrl: string;
  apiKey: string;
  model: string;
  system: string;
  user: string;
  temperature: number;
  maxTokens: number;
  jsonMode?: boolean;
}

// 网页版：统一通过后端 /api/generate 代理（避免浏览器 CORS，并由 proxy 做登录校验）
export async function callLLM(params: LLMCallParams): Promise<string> {
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('登录已过期，请刷新页面重新登录');
    }
    let message = `API 错误 ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      const text = await res.text().catch(() => '');
      if (text) message = `${message}: ${text}`;
    }
    throw new Error(message);
  }

  const data = await res.json();
  return data.result;
}
