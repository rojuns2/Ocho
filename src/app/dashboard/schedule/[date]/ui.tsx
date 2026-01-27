"use client";

import { useMemo, useState } from "react";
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

type Option = { value: string; label: string };

const COMPLEXES: Option[] = [
  { value: "", label: "Select apartment complex" },
  { value: "harrison-point", label: "Harrison Point Apartments" },
  { value: "wylde-eagle-creek", label: "The Wylde Apartments at Eagle Creek" },
  { value: "m-club", label: "M Club Apartments" },
  { value: "country-lake-townhomes", label: "Country Lake Townhomes" },
  { value: "country-lake-estates", label: "Country Lake Estates" },
];

const UNITS_BY_COMPLEX: Record<string, Option[]> = {
  "harrison-point": [
    { value: "101", label: "101" },
    { value: "102", label: "102" },
    { value: "103", label: "103" },
  ],
  "wylde-eagle-creek": [
    { value: "A1", label: "A1" },
    { value: "A2", label: "A2" },
    { value: "B1", label: "B1" },
  ],
  "m-club": [
    { value: "201", label: "201" },
    { value: "202", label: "202" },
  ],
  "country-lake-townhomes": [
    { value: "T1", label: "T1" },
    { value: "T2", label: "T2" },
  ],
  "country-lake-estates": [
    { value: "E1", label: "E1" },
    { value: "E2", label: "E2" },
  ],
};

export default function DayView({ date }: { date: string }) {
  const router = useRouter();
  const today = useMemo(() => isToday(date), [date]);

  const [showSubmit, setShowSubmit] = useState(false);
  const [complex, setComplex] = useState("");
  const [unit, setUnit] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const submitJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (!complex) return setMsg("Please select an apartment complex.");
    if (!unit) return setMsg("Please select a unit.");
    if (!jobDescription.trim()) return setMsg("Job Description is required.");

    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    setShowSubmit(false);
    setComplex("");
    setUnit("");
    setJobDescription("");
    setNotes("");
    setMsg("Job submitted.");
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

      <div className={styles.primaryActionWrap}>
        <button
          className={styles.primaryBtn}
          onClick={() => setShowSubmit((v) => !v)}
        >
          Submit Job
        </button>
      </div>

      {showSubmit ? (
        <div className={styles.formWrap}>
          <h2 className={styles.formTitle}>Submit Completed Job</h2>
          <p className={styles.formSubtitle}>
            Document your work with details.
          </p>

          <form onSubmit={submitJob}>
            <div className={styles.card}>
              <div className={styles.cardTitle}>Job Location</div>

              <div className={styles.grid}>
                <div>
                  <label className={styles.label}>Apartment Complex</label>
                  <select
                    className={styles.select}
                    value={complex}
                    onChange={(e) => {
                      setComplex(e.target.value);
                      setUnit("");
                    }}
                  >
                    {COMPLEXES.map((o) => (
                      <option key={o.value} value={o.value}>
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
                    disabled={!complex}
                    onChange={(e) => setUnit(e.target.value)}
                  >
                    <option value="">
                      {complex
                        ? "Select unit"
                        : "Select apartment complex first"}
                    </option>
                    {(UNITS_BY_COMPLEX[complex] ?? []).map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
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

            <button
              type="button"
              className={styles.cancelBtn}
              onClick={() => setShowSubmit(false)}
            >
              Cancel
            </button>
          </form>
        </div>
      ) : (
        <div className={styles.emptyBox} />
      )}
    </main>
  );
}
