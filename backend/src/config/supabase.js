const { createClient } = require('@supabase/supabase-js');
const env = require('./env');

const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);

// Server-side client. Uses the service role key, so it must NEVER be exposed to the browser.
const supabase = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

module.exports = { supabase, isSupabaseConfigured };
