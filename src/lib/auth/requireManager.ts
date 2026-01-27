import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export async function requireManager() {
  const supabase = await supabaseServer();

  const { data: auth, error: authErr } = await supabase.auth.getUser();
  if (authErr || !auth.user) redirect("/");

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (!me || me.role !== "manager") redirect("/dashboard");

  return { supabase, user: auth.user, me };
}
