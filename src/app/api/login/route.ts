import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { COOKIE_NAME, createSessionToken } from '@/lib/auth/session';
import { parseUsers } from '@/lib/auth/users';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 });
  }

  const { username, password } = body;
  const secret = process.env.AUTH_SECRET || '';
  if (!secret) {
    return NextResponse.json(
      { error: '服务器未配置 AUTH_SECRET' },
      { status: 500 },
    );
  }

  const users = parseUsers(process.env.AUTH_USERS);
  if (!username || !password || users[username] !== password) {
    return NextResponse.json({ error: '账号或密码错误' }, { status: 401 });
  }

  const token = await createSessionToken(username, secret);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60,
  });
  return res;
}
