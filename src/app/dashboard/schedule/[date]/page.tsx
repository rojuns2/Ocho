import { supabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

import ManagerDayView from "./manager-day-view";
import EmployeeDayView from "./ui"; // ✅ this is your existing employee day view file

export const dynamic = "force-dynamic";

export default async function ScheduleDayPage({
  params,
}: {
  params: { date: string };
}) {
  const { date } = params;

  const supabase = await supabaseServer();
  const { data: auth, error: authErr } = await supabase.auth.getUser();
  if (authErr || !auth?.user) redirect("/");

  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (meErr || !me) redirect("/");

  // Managers see TODO list
  if (me.role === "manager") {
    return <ManagerDayView date={date} />;
  }

  // Employees see job submission page (your existing UI)
  return <EmployeeDayView date={date} />;
}
