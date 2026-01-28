import { supabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ManagerDayView from "./manager-day-view";
import DayView from "./DayView"; // keep your employee view if you want

export const dynamic = "force-dynamic";

export default async function ScheduleDayPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;

  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth?.user) redirect("/");

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  // Managers see TODO list
  if (me?.role === "manager") {
    return <ManagerDayView date={date} />;
  }

  // Employees keep existing page (job submission)
  return <DayView date={date} />;
}
