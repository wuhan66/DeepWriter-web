// 轻量会话令牌：HMAC-SHA256 签名的 cookie，无需数据库。
// 用 Web Crypto，proxy(Edge) 和路由(Node) 都能跑。

const COOKIE_NAME = 'dw_session';
const DEFAULT_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 天

export { COOKIE_NAME };

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToB64url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function strToB64url(str: string): string {
  return bytesToB64url(encoder.encode(str));
}

function b64urlToStr(b64url: string): string {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return decoder.decode(bytes);
}

async function getKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function createSessionToken(
  username: string,
  secret: string,
  ttlMs: number = DEFAULT_TTL_MS,
): Promise<string> {
  const payloadB64 = strToB64url(
    JSON.stringify({ u: username, exp: Date.now() + ttlMs }),
  );
  const key = await getKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64));
  return `${payloadB64}.${bytesToB64url(new Uint8Array(sig))}`;
}

export async function verifySessionToken(
  token: string,
  secret: string,
): Promise<string | null> {
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const payloadB64 = token.slice(0, dot);
  const sigB64 = token.slice(dot + 1);

  const key = await getKey(secret);
  const expected = bytesToB64url(
    new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64))),
  );
  if (expected !== sigB64) return null;

  try {
    const payload = JSON.parse(b64urlToStr(payloadB64));
    if (typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    return typeof payload.u === 'string' ? payload.u : null;
  } catch {
    return null;
  }
}
