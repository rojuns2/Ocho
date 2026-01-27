import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const supabase = await supabaseServer();

  // must be logged in
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const complexId = searchParams.get("complex_id");

  if (!complexId) {
    return NextResponse.json({ error: "Missing complex_id" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("apartment_units")
    .select("id, unit_number, complex_id")
    .eq("complex_id", complexId) // ✅ THIS matches your schema
    .order("unit_number", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ units: data ?? [] });
}
