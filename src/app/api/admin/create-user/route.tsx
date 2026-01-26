import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

type Role = "manager" | "employee";

export async function POST(req: Request) {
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

  const body = await req.json();

  const first_name = String(body.first_name ?? "").trim();
  const last_name = String(body.last_name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const role = (String(body.role ?? "employee") as Role) || "employee";

  if (!first_name || !last_name || !email || !password) {
    return NextResponse.json(
      { error: "first_name, last_name, email, and password are required." },
      { status: 400 }
    );
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Missing SUPABASE_SERVICE_ROLE_KEY on the server." },
      { status: 500 }
    );
  }

  // Admin client (service role)
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Create auth user
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createErr || !created.user) {
    return NextResponse.json(
      { error: createErr?.message ?? "Could not create user" },
      { status: 400 }
    );
  }

  // ✅ Update Auth user metadata + display name (+ phone if provided)
  await admin.auth.admin.updateUserById(created.user.id, {
    user_metadata: {
      display_name: `${first_name} ${last_name}`,
      first_name,
      last_name,
      phone: phone || null,
    },
    ...(phone ? { phone } : {}),
  });

  // Create profile row (source of truth for app)
  const { error: profileErr } = await supabase.from("profiles").insert({
    id: created.user.id,
    first_name,
    last_name,
    phone: phone || null,
    role,
  });

  if (profileErr) {
    // Cleanup auth user if profile fails
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ error: profileErr.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, user_id: created.user.id });
}
