import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

type Role = "manager" | "employee";

type Ctx = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: Request, { params }: Ctx) {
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

  if (meErr || (me?.role as Role) !== "manager") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const body = await req.json().catch(() => ({}));
  const is_active = Boolean(body?.is_active);

  const { data, error } = await supabase
    .from("profiles")
    .update({ is_active })
    .eq("id", id)
    .eq("role", "employee")
    .select("id, is_active")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Employee not found." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, employee: data });
}
