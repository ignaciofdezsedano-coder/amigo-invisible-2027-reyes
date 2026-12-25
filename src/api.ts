import { createClient, type SupabaseClient } from '@supabase/supabase-js';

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

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const configured = Boolean(url && key);

let client: SupabaseClient | undefined;

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  client ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.rpc(fn, args);
  if (error) throw new Error(error.message);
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
