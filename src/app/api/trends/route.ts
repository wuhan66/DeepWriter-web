import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const { apiKey, system, user, temperature = 0.6, model = 'claude-sonnet-4-6' } = await req.json();

  if (!apiKey) {
    return NextResponse.json({ error: '趋势雷达需要 Anthropic API Key（DeepSeek 不支持联网搜索）' }, { status: 400 });
  }

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 4000,
        temperature,
        system,
        messages: [{ role: 'user', content: user }],
        tools: [{
          type: 'web_search_20250305',
          name: 'web_search',
        }],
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
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
