import { supabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ManagerDayView from "./manager-day-view";
import EmployeeDayView from "./employee-day-view";

export const dynamic = "force-dynamic";

export default async function ScheduleDayPage({
  params,
}: {
  params: { date: string };
}) {
  const { date } = params;

  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth?.user) redirect("/");

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (me?.role === "manager") {
    return <ManagerDayView date={date} />;
  }

  return <EmployeeDayView date={date} />;
}
