import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import ManagerDayView from "./manager-day-view";
import EmployeeDayView from "./employee-day-view";

export const dynamic = "force-dynamic";

export default async function ScheduleDayPage({
  params,
}: {
  params: { date?: string };
}) {
  const date = params?.date;

  // If the URL is missing the date param, kick back to schedule home
  if (!date || date === "undefined") {
    redirect("/dashboard/schedule");
  }

  // Auth check
  const supabase = await supabaseServer();
  const { data: auth, error: authErr } = await supabase.auth.getUser();
  if (authErr || !auth?.user) redirect("/");

  // Determine role
  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (meErr || !me) redirect("/");

  const isManager = me.role === "manager";

  // Manager sees todo list. Employee sees employee day view.
  return isManager ? <ManagerDayView date={date} /> : <EmployeeDayView date={date} />;
}
