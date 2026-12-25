// Neon Data API client. Every call needs a JWT, so we use Neon Auth's anonymous
// token: no sign-up, no login, nothing for the user to see.

export interface PlayerInfo {
  name: string;
  title: string;
  revealed_at: string | null;
  recipient_name: string | null;
}

export interface AdminInfo {
  title: string;
  players: { name: string; token: string; revealed_at: string | null }[];
}

const authUrl = import.meta.env.VITE_NEON_AUTH_URL;
const apiUrl = import.meta.env.VITE_NEON_DATA_API_URL;

export const configured = Boolean(authUrl && apiUrl);

// The database sleeps when idle, so the first request can be slow.
const TIMEOUT_MS = 20_000;

let cached: { token: string; expiresAt: number } | undefined;

async function anonymousToken(): Promise<string> {
  if (cached && cached.expiresAt - 60_000 > Date.now()) return cached.token;
  const res = await fetch(`${authUrl}/token/anonymous`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const body = (await res.json()) as { token: string; expires_at: number };
  cached = { token: body.token, expiresAt: body.expires_at * 1000 };
  return body.token;
}

async function rpc<T>(fn: string, args: Record<string, unknown>, retry = true): Promise<T> {
  const res = await fetch(`${apiUrl}/rpc/${fn}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${await anonymousToken()}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // A rejected token (for example, a wrong phone clock) is fetched again once.
  if (res.status === 401 && retry) {
    cached = undefined;
    return rpc<T>(fn, args, false);
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message ?? `rpc ${res.status}`);
  return data as T;
}

export const createGame = (code: string, title: string, names: string[]) =>
  rpc<string>('create_game', { p_code: code, p_title: title, p_names: names });

export const adminStatus = (token: string) =>
  rpc<AdminInfo | null>('admin_status', { p_admin_token: token });

export const deleteGame = (token: string) =>
  rpc<null>('delete_game', { p_admin_token: token });

export const getPlayer = (token: string) => rpc<PlayerInfo | null>('get_player', { p_token: token });

export const reveal = (token: string) => rpc<string | null>('reveal', { p_token: token });
