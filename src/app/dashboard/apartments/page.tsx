import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import ApartmentsClient from "./ui";

export default async function ApartmentsPage() {
  const supabase = await supabaseServer();

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/");

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (me?.role !== "manager") redirect("/dashboard");

  return <ApartmentsClient />;
}
