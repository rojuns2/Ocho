import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import ManagerDayView from "@/app/dashboard/schedule/[date]/manager-day-view";

export const dynamic = "force-dynamic";

export default async function ManagerScheduleDayPage({
  params,
}: {
  params: { date?: string };
}) {
  const date = params?.date;
  if (!date || date === "undefined") redirect("/dashboard/manager/schedule");

  const supabase = await supabaseServer();
  const { data: auth, error: authErr } = await supabase.auth.getUser();
  if (authErr || !auth?.user) redirect("/");

  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (meErr || !me || me.role !== "manager") redirect("/dashboard");

  return <ManagerDayView date={date} />;
}
