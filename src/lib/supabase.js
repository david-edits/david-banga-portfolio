import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://xdlmtobewzxhjogygxkh.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_uX7ZnfD3V9FfMnwh8icBbA_7Qx3Tvfk';

export const supabase = createClient(supabaseUrl, supabaseKey);
