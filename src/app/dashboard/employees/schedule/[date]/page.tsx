import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import EmployeeDayView from "@/app/dashboard/schedule/[date]/employee-day-view";

export const dynamic = "force-dynamic";

export default async function EmployeeScheduleDayPage({
  params,
}: {
  params: { date?: string };
}) {
  const date = params.date;
  if (!date) redirect("/dashboard/employees/schedule");

  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth?.user) redirect("/");

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (me?.role !== "employee") redirect("/dashboard");

  return <EmployeeDayView date={date} />;
}
