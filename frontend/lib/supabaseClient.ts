import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Validate URL syntax and check if Supabase key is a valid JWT token (must start with 'eyJ')
const isValidConfig = (url: string, key: string): boolean => {
  if (!url || !key) return false;
  
  const isJwt = key.trim().startsWith('eyJ');
  if (!isJwt && key.trim() !== '') {
    console.warn(
      `Warning: NEXT_PUBLIC_SUPABASE_ANON_KEY does not start with 'eyJ'. ` +
      `Supabase keys are JWTs. Your key is likely misconfigured.`
    );
  }

  try {
    new URL(url);
    return isJwt;
  } catch {
    return false;
  }
};

const buildFallbackClient = () => {
  console.warn(
    'Supabase Client is running in FALLBACK MOCK mode. ' +
    'Set valid NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables to connect.'
  );

  // Return a safe proxy client that matches the API signature to prevent build/render errors
  return new Proxy({} as any, {
    get(_target, prop) {
      if (prop === 'auth') {
        return {
          getUser: async () => ({ data: { user: null }, error: null }),
          getSession: async () => ({ data: { session: null }, error: null }),
          onAuthStateChange: () => ({
            data: { subscription: { unsubscribe: () => {} } },
          }),
          signInWithOAuth: async () => {
            alert(
              'Supabase Authentication is not configured properly!\n\n' +
              'Your NEXT_PUBLIC_SUPABASE_ANON_KEY in frontend/.env.local must be a valid Supabase JWT token starting with "eyJ".\n\n' +
              'Note: After modifying .env.local, you must restart your Next.js development server.'
            );
            return { data: {} as any, error: null };
          },
          signOut: async () => ({ error: null }),
        };
      }
      
      if (prop === 'from') {
        return () => {
          const queryBuilder = {
            select: () => queryBuilder,
            eq: () => queryBuilder,
            order: () => queryBuilder,
            single: () => Promise.resolve({ data: null, error: null }),
            then: (resolve: any) => resolve({ data: [], error: null }),
          };
          return queryBuilder;
        };
      }
      
      return () => {};
    },
  });
};

export const supabase = isValidConfig(supabaseUrl, supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : buildFallbackClient();
