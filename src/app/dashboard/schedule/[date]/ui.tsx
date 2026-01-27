"use client";

import { useRouter } from "next/navigation";

export default function DayView({ date }: { date: string }) {
  const router = useRouter();

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <button
        type="button"
        onClick={() => router.back()}
        style={{
          padding: "8px 12px",
          borderRadius: 8,
          border: "1px solid #ccc",
          background: "white",
          cursor: "pointer",
          marginBottom: 16,
        }}
      >
        ← Back
      </button>

      <h1 style={{ marginTop: 0 }}>Schedule for {date}</h1>

      <div
        style={{
          marginTop: 16,
          padding: 18,
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          background: "white",
          minHeight: 240,
        }}
      >
        {/* Página en blanco por ahora */}
      </div>
    </main>
  );
}
