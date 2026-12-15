import { createClient, SupabaseClient } from '@supabase/supabase-js';
let c: SupabaseClient | null = null;
export function sb(): SupabaseClient {
  if (!c) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi');
    c = createClient(url, key);
  }
  return c;
}
