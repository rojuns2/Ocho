import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const supabase = await supabaseServer();

  // auth
  const { data: auth, error: authErr } = await supabase.auth.getUser();
  if (authErr || !auth?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // must be manager
  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (meErr || me?.role !== "manager") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const todo_date = searchParams.get("date"); // YYYY-MM-DD
  if (!todo_date) {
    return NextResponse.json({ error: "Missing date" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("manager_todos")
    .select("id, todo_date, title, todo_time, done, created_at")
    .eq("manager_id", auth.user.id)
    .eq("todo_date", todo_date)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ todos: data ?? [] });
}

export async function POST(req: Request) {
  const supabase = await supabaseServer();

  // auth
  const { data: auth, error: authErr } = await supabase.auth.getUser();
  if (authErr || !auth?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // must be manager
  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();

  if (meErr || me?.role !== "manager") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const todo_date = String(body.todo_date ?? "").trim(); // YYYY-MM-DD
  const title = String(body.title ?? "").trim();
  const todo_time = String(body.todo_time ?? "").trim();

  if (!todo_date || !title || !todo_time) {
    return NextResponse.json(
      { error: "todo_date, title, and todo_time are required" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("manager_todos")
    .insert({
      manager_id: auth.user.id,
      todo_date,
      title,
      todo_time,
      done: false,
    })
    .select("id, todo_date, title, todo_time, done, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ todo: data });
}
