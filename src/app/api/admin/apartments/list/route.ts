import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

async function requireManager(supabase: any) {
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) {
    return {
      ok: false as const,
      res: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (meErr || me?.role !== "manager") {
    return {
      ok: false as const,
      res: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { ok: true as const };
}

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = params.id;

  const { data, error } = await supabase
    .from("apartment_complexes")
    .select("id, name, created_at")
    .eq("id", id)
    .maybeSingle(); // ✅ prevents the single() crash

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Apartment not found" }, { status: 404 });

  return NextResponse.json({ apartment: data });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = params.id;
  const body = await req.json();
  const name = String(body?.name ?? "").trim();

  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  const { data, error } = await supabase
    .from("apartment_complexes")
    .update({ name })
    .eq("id", id)
    .select("id, name, created_at")
    .maybeSingle(); // ✅ safer

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Apartment not found" }, { status: 404 });

  return NextResponse.json({ ok: true, apartment: data });
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = params.id;

  const { error } = await supabase.from("apartment_complexes").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
