import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import ManagerDayView from "./manager-day-view";

export const dynamic = "force-dynamic";

export default async function ManagerScheduleDayPage({
  params,
}: {
  params: { date?: string };
}) {
  const date = params.date;
  if (!date) redirect("/dashboard/schedule");

  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth?.user) redirect("/");

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (me?.role !== "manager") redirect("/dashboard");

  return <ManagerDayView date={date} />;
}
