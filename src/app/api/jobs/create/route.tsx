import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

function getFileExt(name: string) {
  const idx = name.lastIndexOf(".");
  if (idx === -1) return "jpg";
  return name.slice(idx + 1).toLowerCase() || "jpg";
}

export async function POST(req: Request) {
  const supabase = await supabaseServer();

  // must be logged in
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = authData.user.id;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }

  const work_date = String(form.get("work_date") ?? "").trim(); // YYYY-MM-DD
  const complex_id = String(form.get("complex_id") ?? "").trim();
  const unit_id = String(form.get("unit_id") ?? "").trim();
  const job_description = String(form.get("job_description") ?? "").trim();
  const notes = String(form.get("notes") ?? "").trim();

  const before = form.get("before_photo");
  const after = form.get("after_photo");

  if (!work_date) return NextResponse.json({ error: "Missing work_date" }, { status: 400 });
  if (!complex_id) return NextResponse.json({ error: "Missing complex_id" }, { status: 400 });
  if (!unit_id) return NextResponse.json({ error: "Missing unit_id" }, { status: 400 });
  if (!job_description) {
    return NextResponse.json({ error: "Job description is required" }, { status: 400 });
  }

  // Generate a job id now so we can namespace uploads
  const jobId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const bucket = "job_photos";

  async function uploadIfPresent(fileLike: FormDataEntryValue | null, label: "before" | "after") {
    if (!fileLike || !(fileLike instanceof File) || fileLike.size === 0) return null;

    const ext = getFileExt(fileLike.name);
    const contentType = fileLike.type || "image/jpeg";

    const bytes = new Uint8Array(await fileLike.arrayBuffer());
    const path = `${userId}/${work_date}/${jobId}/${label}.${ext}`;

    const { error } = await supabase.storage.from(bucket).upload(path, bytes, {
      contentType,
      upsert: false,
    });

    if (error) throw new Error(`Upload failed (${label}): ${error.message}`);
    return path;
  }

  try {
    const before_photo_path = await uploadIfPresent(before, "before");
    const after_photo_path = await uploadIfPresent(after, "after");

    const { data: inserted, error: insErr } = await supabase
      .from("jobs")
      .insert({
        id: jobId,
        employee_id: userId,
        work_date,
        complex_id,
        unit_id,
        job_description,
        notes: notes || null,
        before_photo_path,
        after_photo_path,
      })
      .select("id")
      .single();

    if (insErr) {
      return NextResponse.json({ error: insErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, job_id: inserted.id }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Failed to submit job" }, { status: 500 });
  }
}
