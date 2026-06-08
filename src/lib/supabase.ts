import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-url.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

// Fallback checking to prevent runtime crash if keys are missing initially
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.warn(
    'Supabase environment variables are missing. Platform will run in local storage simulator mode.'
  );
}

// Avoid WebSocket crash in Node.js environments (Next.js server-side / SSR / pre-render)
const clientOptions: any = {};
if (typeof window === 'undefined' && typeof global !== 'undefined' && !global.WebSocket) {
  class DummyWebSocket {
    constructor() {}
  }
  clientOptions.realtime = {
    transport: DummyWebSocket
  };
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, clientOptions);

