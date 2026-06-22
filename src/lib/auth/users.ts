// 解析环境变量里的固定账号：AUTH_USERS="alice:pass1,bob:pass2"
export function parseUsers(raw: string | undefined): Record<string, string> {
  const map: Record<string, string> = {};
  if (!raw) return map;
  for (const pair of raw.split(',')) {
    const idx = pair.indexOf(':');
    if (idx > 0) {
      const user = pair.slice(0, idx).trim();
      const pass = pair.slice(idx + 1).trim();
      if (user) map[user] = pass;
    }
  }
  return map;
}
