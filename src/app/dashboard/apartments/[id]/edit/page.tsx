import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import EditApartmentClient from "./ui";

export default async function EditApartmentPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await supabaseServer();

  // must be logged in
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/");

  // must be manager
  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (me?.role !== "manager") redirect("/dashboard");

  // load apartment
  const { data: apt, error } = await supabase
    .from("apartment_complexes")
    .select("id, name")
    .eq("id", params.id)
    .single();

  if (error || !apt) redirect("/dashboard/apartments");

  return <EditApartmentClient id={apt.id} initialName={apt.name} />;
}
