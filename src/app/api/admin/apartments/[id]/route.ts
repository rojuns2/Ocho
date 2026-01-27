import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export async function DELETE(req: Request) {
  const supabase = await supabaseServer();

  // must be logged in
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // must be manager
  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (meErr || me?.role !== "manager") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // get id from URL: /api/admin/apartments/:id
  const id = req.url.split("/").pop();
  if (!id) {
    return NextResponse.json({ error: "Missing apartment id" }, { status: 400 });
  }

  const { error } = await supabase
    .from("apartment_complexes")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
