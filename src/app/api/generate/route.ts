import { NextRequest, NextResponse } from 'next/server';

// 单步生成可能较慢，拉到免费版允许的最大时长（Vercel Hobby 上限 60 秒）。
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const {
    protocol, baseUrl, apiKey, model,
    system, user, temperature, maxTokens = 4000, jsonMode,
  } = await req.json();

  if (!apiKey) {
    return NextResponse.json({ error: '缺少 API Key' }, { status: 400 });
  }

  try {
    if (protocol === 'anthropic') {
      return await callAnthropic({ baseUrl, apiKey, model, system, user, temperature, maxTokens });
    }
    return await callOpenAICompatible({ baseUrl, apiKey, model, system, user, temperature, maxTokens, jsonMode });
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function callAnthropic(opts: {
  baseUrl: string; apiKey: string; model: string; system: string; user: string;
  temperature: number; maxTokens: number;
}) {
  const url = `${opts.baseUrl}/v1/messages`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': opts.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: opts.model,
      max_tokens: opts.maxTokens,
      temperature: opts.temperature,
      system: opts.system,
      messages: [{ role: 'user', content: opts.user }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Anthropic API ${res.status}: ${err}`);
  }

  const data = await res.json();
  const text = data.content
    .filter((b: { type: string }) => b.type === 'text')
    .map((b: { text: string }) => b.text)
    .join('\n');

  return NextResponse.json({ result: text });
}

async function callOpenAICompatible(opts: {
  baseUrl: string; apiKey: string; model: string; system: string; user: string;
  temperature: number; maxTokens: number; jsonMode?: boolean;
}) {
  const isReasoner = opts.model.includes('reasoner');

  const messages: Array<{ role: string; content: string }> = [];

  if (isReasoner) {
    messages.push({
      role: 'user',
      content: `${opts.system}\n\n---\n\n${opts.user}`,
    });
  } else {
    messages.push({ role: 'system', content: opts.system });
    messages.push({ role: 'user', content: opts.user });
  }

  const body: Record<string, unknown> = {
    model: opts.model,
    messages,
    max_tokens: opts.maxTokens,
    stream: false,
  };

  if (!isReasoner) {
    body.temperature = opts.temperature;
  }

  if (opts.jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  const url = `${opts.baseUrl}/chat/completions`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${opts.apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API ${res.status}: ${err}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '';

  return NextResponse.json({ result: text });
}
