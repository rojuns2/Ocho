import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Next.js 16+: cookies() is async, so this helper must be async.
 * Use: const supabase = await supabaseServer();
 */
export const supabaseServer = async () => {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // In Server Components, setting cookies can throw; Route Handlers/Middleware can set.
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // ignore
          }
        },
      },
    }
  );
};
