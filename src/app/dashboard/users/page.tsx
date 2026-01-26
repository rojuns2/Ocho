import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import UsersForm from "./users-form";

export default async function UsersPage() {
  const supabase = await supabaseServer();

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/");

  const { data: me } = await supabase
    .from("profiles")
    .select("role, first_name")
    .eq("id", auth.user.id)
    .single();

  if (me?.role !== "manager") redirect("/dashboard");

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: 24 }}>
      <h1 style={{ fontSize: 26, marginBottom: 8 }}>User Management</h1>
      <p style={{ color: "#555", marginBottom: 20 }}>
        Manager: {me?.first_name ?? "Account"}
      </p>

      <UsersForm />
    </main>
  );
}
