"use client";

import { useRouter } from "next/navigation";

export default function EmployeeDayView({ date }: { date: string }) {
  const router = useRouter();

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <button
        onClick={() => router.back()}
        style={{
          padding: "10px 14px",
          borderRadius: 10,
          border: "1px solid #e5e7eb",
          background: "#fff",
          cursor: "pointer",
          marginBottom: 18,
        }}
        type="button"
      >
        ← Back
      </button>

      <h1 style={{ fontSize: 42, margin: "0 0 8px 0" }}>My Schedule</h1>
      <p style={{ color: "#6b7280", margin: 0 }}>{date}</p>

      <div
        style={{
          marginTop: 18,
          border: "1px solid #e5e7eb",
          borderRadius: 14,
          padding: 18,
          minHeight: 220,
          background: "#fff",
        }}
      >
        {/* Employee view content goes here later */}
      </div>
    </main>
  );
}
