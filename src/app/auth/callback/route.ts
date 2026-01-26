import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // Create the response up-front so we can attach cookies to it
  const response = NextResponse.redirect(`${origin}/`);

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          // ✅ read cookies from the incoming request (sync)
          getAll() {
            // Next.js Request has cookies.getAll()
            // @ts-ignore - Request typing can be narrow depending on TS/lib settings
            return (request as any).cookies.getAll();
          },
          // ✅ write cookies to the outgoing response
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    await supabase.auth.exchangeCodeForSession(code);
  }

  return response;
}
