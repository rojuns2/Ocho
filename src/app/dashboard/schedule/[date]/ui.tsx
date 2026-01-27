"use client";

import { useRouter } from "next/navigation";

export default function DayView({ date }: { date: string }) {
  const router = useRouter();

  return (
    <main style={{ maxWidth: 800, margin: "40px auto", padding: 16 }}>
      <button onClick={() => router.back()} style={{ marginBottom: 16 }}>
        ← Back
      </button>

      <h1>My Schedule for {date}</h1>

      <div
        style={{
          marginTop: 16,
          padding: 20,
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          minHeight: 200,
        }}
      >
        {/* Empty for now */}
      </div>
    </main>
  );
}
