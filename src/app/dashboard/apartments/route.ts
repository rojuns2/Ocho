import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

async function requireManager(supabase: any) {
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) {
    return { ok: false, res: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (meErr || me?.role !== "manager") {
    return { ok: false, res: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { ok: true as const };
}

function getIdFromUrl(req: Request) {
  const parts = new URL(req.url).pathname.split("/");
  return parts[parts.length - 1]; // last segment is the :id
}

export async function PATCH(req: Request) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = getIdFromUrl(req);
  const body = await req.json();
  const name = String(body?.name ?? "").trim();

  if (!id) return NextResponse.json({ error: "Missing apartment id" }, { status: 400 });
  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  const { error } = await supabase
    .from("apartment_complexes")
    .update({ name })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = getIdFromUrl(req);
  if (!id) return NextResponse.json({ error: "Missing apartment id" }, { status: 400 });

  const { error } = await supabase.from("apartment_complexes").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
