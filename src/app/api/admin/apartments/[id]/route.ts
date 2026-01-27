import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

type Role = "manager" | "employee";

async function requireManager(supabase: Awaited<ReturnType<typeof supabaseServer>>) {
  // must be logged in
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) {
    return { ok: false as const, res: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  // must be manager
  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (meErr || (me?.role as Role) !== "manager") {
    return { ok: false as const, res: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { ok: true as const, userId: authData.user.id };
}

/**
 * GET /api/admin/apartments/:id
 */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = String(params?.id ?? "").trim();
  if (!id || id === "undefined") {
    return NextResponse.json({ error: "Missing apartment id" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("apartment_complexes")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ apartment: data });
}

/**
 * PUT /api/admin/apartments/:id
 * Body: { name?: string, ...any other editable fields }
 */
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = String(params?.id ?? "").trim();
  if (!id || id === "undefined") {
    return NextResponse.json({ error: "Missing apartment id" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const name = body?.name != null ? String(body.name).trim() : undefined;

  // Update only fields you want to allow
  const update: Record<string, any> = {};
  if (typeof name === "string") update.name = name;

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("apartment_complexes")
    .update(update)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ ok: true, apartment: data });
}

/**
 * DELETE /api/admin/apartments/:id
 * IMPORTANT: .select("id") forces Supabase to return deleted rows.
 * If 0 rows deleted -> data will be [] and we return 404 (instead of pretending success).
 */
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = String(params?.id ?? "").trim();
  if (!id || id === "undefined") {
    return NextResponse.json({ error: "Missing apartment id" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("apartment_complexes")
    .delete()
    .eq("id", id)
    .select("id"); // ✅ CRITICAL: lets us detect "deleted 0 rows"

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (!data || data.length === 0) {
    return NextResponse.json(
      { error: "Apartment not found (nothing deleted)" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, deleted_id: data[0].id });
}
