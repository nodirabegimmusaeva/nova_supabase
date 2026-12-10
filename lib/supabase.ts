import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type MatchRow = {
  id: number;
  nickname: string;
  character: string;
  drama: string;
  emoji: string;
  tagline: string;
  created_at: string;
};

let client: SupabaseClient | undefined;

// Lazy initialization lets the quiz and production build work before setup.
export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('The live wall is not configured yet. Add the Supabase URL and anon key, then restart the app.');
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}

export function isMatchRow(value: unknown): value is MatchRow {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  return typeof row.id === 'number' &&
    ['nickname', 'character', 'drama', 'emoji', 'tagline', 'created_at'].every(
      (key) => typeof row[key] === 'string',
    );
}

export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.includes('not configured')) return error.message;
  return fallback;
}
