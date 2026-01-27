"use client";

import { useRouter } from "next/navigation";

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

export default function DayView({ date }: { date: string }) {
  const router = useRouter();
  const today = isToday(date);

  return (
    <main style={{ maxWidth: 800, margin: "40px auto", padding: 16 }}>
      <button
        onClick={() => router.back()}
        style={{
          marginBottom: 16,
          padding: "8px 12px",
          borderRadius: 8,
          border: "1px solid #ccc",
          background: "white",
          cursor: "pointer",
        }}
      >
        ← Back
      </button>

      <h1 style={{ marginBottom: 6 }}>
        My Schedule
      </h1>

      <p style={{ marginTop: 0, color: "#374151" }}>
        {formatReadableDate(date)}{" "}
        {today && (
          <span
            style={{
              marginLeft: 8,
              padding: "2px 8px",
              fontSize: 12,
              borderRadius: 999,
              background: "#3b82f6",
              color: "white",
              fontWeight: 700,
            }}
          >
            Today
          </span>
        )}
      </p>

      <div
        style={{
          marginTop: 16,
          padding: 20,
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          minHeight: 200,
          background: "white",
        }}
      >
        {/* Empty for now */}
      </div>
    </main>
  );
}
