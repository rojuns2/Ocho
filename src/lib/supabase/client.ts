import { createBrowserClient } from "@supabase/ssr";

export const supabaseBrowser = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If env vars are missing (common during misconfigured builds), throw a clearer error
  // BUT only when running in the browser, not during build/prerender.
  if (typeof window !== "undefined") {
    if (!url || !anon) {
      throw new Error(
        "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them in Vercel Environment Variables."
      );
    }
  }

  // During build, return a client with empty strings (won't be used if page is dynamic)
  return createBrowserClient(url ?? "", anon ?? "");
};
