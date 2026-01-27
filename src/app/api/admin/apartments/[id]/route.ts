import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

type Role = "manager" | "employee";

async function requireManager(supabase: any) {
  // must be logged in
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) {
    return {
      ok: false as const,
      res: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  // must be manager
  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (meErr || (me?.role as Role) !== "manager") {
    return {
      ok: false as const,
      res: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { ok: true as const, userId: authData.user.id };
}

async function getIdFromParams(params: Promise<{ id: string }>) {
  const p = await params;
  return String(p?.id ?? "").trim();
}

/**
 * GET /api/admin/apartments/:id
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = await getIdFromParams(params);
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
 */
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await supabaseServer();

  // manager check (keep your existing requireManager if you have it)
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (meErr || me?.role !== "manager") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const aptId = String(id ?? "").trim();
  if (!aptId || aptId === "undefined") {
    return NextResponse.json({ error: "Missing apartment id" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const name = String(body?.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Missing SUPABASE_SERVICE_ROLE_KEY on the server." },
      { status: 500 }
    );
  }

  // ✅ Service role (bypasses RLS)
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data, error } = await admin
    .from("apartment_complexes")
    .update({ name })
    .eq("id", aptId)
    .select("id, name, created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ ok: true, apartment: data });
}

/**
 * DELETE /api/admin/apartments/:id
 * ✅ Uses service-role client so RLS cannot block the deletion.
 * ✅ Still checks caller is a logged-in manager first.
 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await supabaseServer();

  const guard = await requireManager(supabase);
  if (!guard.ok) return guard.res;

  const id = await getIdFromParams(params);
  if (!id || id === "undefined") {
    return NextResponse.json({ error: "Missing apartment id" }, { status: 400 });
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Missing SUPABASE_SERVICE_ROLE_KEY on the server." },
      { status: 500 }
    );
  }

  // ✅ Service role client (bypasses RLS)
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data, error } = await admin
    .from("apartment_complexes")
    .delete()
    .eq("id", id)
    .select("id"); // critical: lets us detect "deleted 0 rows"

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (!data || data.length === 0) {
    return NextResponse.json(
      { error: "Apartment not found (nothing deleted)" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, deleted_id: data[0].id });
}
