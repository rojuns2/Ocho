"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./day.module.css";

function formatReadableDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function isToday(dateStr: string) {
  const today = new Date();
  const d = new Date(dateStr + "T00:00:00");
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  );
}

type ComplexRow = { id: string; name: string };
type UnitRow = { id: string; unit_number: string | number };
type Option = { value: string; label: string };

export default function DayView({ date }: { date: string }) {
  const router = useRouter();
  const today = useMemo(() => isToday(date), [date]);

  // Complex dropdown
  const [complexOptions, setComplexOptions] = useState<Option[]>([
    { value: "", label: "Loading apartment complexes..." },
  ]);
  const [complexLoading, setComplexLoading] = useState(true);
  const [complexErr, setComplexErr] = useState<string | null>(null);

  // Unit dropdown
  const [unitOptions, setUnitOptions] = useState<Option[]>([
    { value: "", label: "Select apartment complex first" },
  ]);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [unitsErr, setUnitsErr] = useState<string | null>(null);

  // Form state
  const [complex, setComplex] = useState("");
  const [unit, setUnit] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [notes, setNotes] = useState("");

  // Photo state (local only for now)
  const [beforePhoto, setBeforePhoto] = useState<File | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Load apartment complexes
  useEffect(() => {
    let cancelled = false;

    async function loadComplexes() {
      setComplexLoading(true);
      setComplexErr(null);

      try {
        const res = await fetch("/api/apartment-complexes/list", { method: "GET" });
        const contentType = res.headers.get("content-type") || "";
        const payload = contentType.includes("application/json")
          ? await res.json()
          : { error: await res.text() };

        if (!res.ok) throw new Error(payload?.error ?? "Failed to load complexes.");

        const rows: ComplexRow[] = payload?.complexes ?? [];
        const opts: Option[] = [
          { value: "", label: "Select apartment complex" },
          ...rows.map((c) => ({ value: c.id, label: c.name })),
        ];

        if (!cancelled) setComplexOptions(opts);
      } catch (e: any) {
        if (!cancelled) {
          setComplexErr(e?.message ?? "Failed to load complexes.");
          setComplexOptions([{ value: "", label: "Select apartment complex" }]);
        }
      } finally {
        if (!cancelled) setComplexLoading(false);
      }
    }

    loadComplexes();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load units when complex changes
  useEffect(() => {
    let cancelled = false;

    async function loadUnits(complexId: string) {
      setUnitsLoading(true);
      setUnitsErr(null);

      try {
        const res = await fetch(
          `/api/apartment-units/list?complex_id=${encodeURIComponent(complexId)}`,
          { method: "GET" }
        );

        const contentType = res.headers.get("content-type") || "";
        const payload = contentType.includes("application/json")
          ? await res.json()
          : { error: await res.text() };

        if (!res.ok) throw new Error(payload?.error ?? "Failed to load units.");

        const rows: UnitRow[] = payload?.units ?? [];
        const opts: Option[] = [
          { value: "", label: "Select unit" },
          ...rows.map((u) => ({ value: u.id, label: String(u.unit_number) })),
        ];

        if (!cancelled) setUnitOptions(opts);
      } catch (e: any) {
        if (!cancelled) {
          setUnitsErr(e?.message ?? "Failed to load units.");
          setUnitOptions([{ value: "", label: "Select unit" }]);
        }
      } finally {
        if (!cancelled) setUnitsLoading(false);
      }
    }

    setUnit("");
    setUnitsErr(null);

    if (!complex) {
      setUnitOptions([{ value: "", label: "Select apartment complex first" }]);
      return;
    }

    loadUnits(complex);

    return () => {
      cancelled = true;
    };
  }, [complex]);

  const resetForm = () => {
    setComplex("");
    setUnit("");
    setJobDescription("");
    setNotes("");
    setBeforePhoto(null);
    setAfterPhoto(null);
  };

  const submitJob = async (e: React.FormEvent) => {
  e.preventDefault();
  setMsg(null);

  if (!complex) return setMsg("Please select an apartment complex.");
  if (!unit) return setMsg("Please select a unit.");
  if (!jobDescription.trim()) return setMsg("Job Description is required.");

  setSaving(true);

  try {
    const fd = new FormData();
    fd.append("work_date", date); // date is already YYYY-MM-DD in your route
    fd.append("complex_id", complex);
    fd.append("unit_id", unit);
    fd.append("job_description", jobDescription);
    fd.append("notes", notes);

    if (beforePhoto) fd.append("before_photo", beforePhoto);
    if (afterPhoto) fd.append("after_photo", afterPhoto);

    const res = await fetch("/api/jobs/create", {
      method: "POST",
      body: fd,
    });

    const contentType = res.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await res.json()
      : { error: await res.text() };

    if (!res.ok) {
      setMsg(payload?.error ?? "Failed to submit job.");
      setSaving(false);
      return;
    }

    setMsg("Job submitted successfully!");
    resetForm();
  } catch (e: any) {
    setMsg(e?.message ?? "Failed to submit job.");
  } finally {
    setSaving(false);
  }
};

  return (
    <main className={styles.page}>
      <button className={styles.backBtn} onClick={() => router.back()}>
        ← Back
      </button>

      <h1 className={styles.h1}>My Schedule</h1>

      <p className={styles.subline}>
        {formatReadableDate(date)}
        {today && <span className={styles.badgeToday}>Today</span>}
      </p>

      <div className={styles.formWrap}>
        <h2 className={styles.formTitle}>Submit Completed Job</h2>
        <p className={styles.formSubtitle}>Document your work with details.</p>

        <form onSubmit={submitJob}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Job Location</div>

            {complexErr && <p className={styles.messageErr}>{complexErr}</p>}
            {unitsErr && <p className={styles.messageErr}>{unitsErr}</p>}

            <div className={styles.grid}>
              <div>
                <label className={styles.label}>Apartment Complex</label>
                <select
                  className={styles.select}
                  value={complex}
                  onChange={(e) => setComplex(e.target.value)}
                  disabled={complexLoading}
                >
                  {complexOptions.map((o) => (
                    <option key={o.value || o.label} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={styles.label}>Unit</label>
                <select
                  className={`${styles.select} ${
                    !complex ? styles.selectDisabled : ""
                  }`}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  disabled={!complex || unitsLoading}
                >
                  {unitOptions.map((o) => (
                    <option key={o.value || o.label} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ✅ Photos */}
          <div className={styles.card}>
            <div className={styles.cardTitle}>Job Photos</div>

            <div className={styles.grid}>
              <div>
                <label className={styles.label}>Before Photo</label>
                <input
                  className={styles.fileInput}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => setBeforePhoto(e.target.files?.[0] ?? null)}
                />
                {beforePhoto && (
                  <p className={styles.muted}>Selected: {beforePhoto.name}</p>
                )}
              </div>

              <div>
                <label className={styles.label}>After Photo</label>
                <input
                  className={styles.fileInput}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => setAfterPhoto(e.target.files?.[0] ?? null)}
                />
                {afterPhoto && (
                  <p className={styles.muted}>Selected: {afterPhoto.name}</p>
                )}
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardTitle}>Job Description *</div>
            <textarea
              className={styles.textarea}
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Describe the work performed..."
            />
          </div>

          <div className={styles.card}>
            <div className={styles.cardTitle}>Additional Notes</div>
            <textarea
              className={styles.textarea}
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional details..."
            />
          </div>

          {msg && (
            <p
              className={
                msg.toLowerCase().includes("fail")
                  ? styles.messageErr
                  : styles.messageOk
              }
            >
              {msg}
            </p>
          )}

          <button
            className={`${styles.submitBtn} ${
              saving ? styles.submitBtnDisabled : ""
            }`}
            disabled={saving}
            type="submit"
          >
            {saving ? "Submitting..." : "Submit Job"}
          </button>
        </form>
      </div>
    </main>
  );
}
