import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import EditApartmentClient from "./ui";

export default async function EditApartmentPage(props: any) {
  const supabase = await supabaseServer();

  // must be logged in
  const { data: auth, error: authErr } = await supabase.auth.getUser();
  if (authErr || !auth.user) redirect("/");

  // must be manager
  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (meErr || me?.role !== "manager") redirect("/dashboard");

  // ✅ Robust params handling (object OR Promise)
  const rawParams = props?.params;
  const resolvedParams =
    rawParams && typeof rawParams?.then === "function" ? await rawParams : rawParams;

  const id = resolvedParams?.id;

  // If id is still missing, show a helpful error instead of redirecting
  if (!id) {
    return (
      <main style={{ maxWidth: 720, margin: "40px auto", padding: 24 }}>
        <h1 style={{ fontSize: 26, marginBottom: 12 }}>Edit Apartment</h1>
        <p style={{ color: "red" }}>
          Missing route param <b>id</b>. URL must be:
          <br />
          /dashboard/apartments/&lt;uuid&gt;/edit
        </p>
      </main>
    );
  }

  return <EditApartmentClient id={id} />;
}
