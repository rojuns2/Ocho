"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function formatDate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function MyScheduleCalendar() {
  const router = useRouter();

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const monthLabel = month.toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });

  const days = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();

    const firstDay = new Date(year, m, 1);
    const startDay = firstDay.getDay(); // Sunday start
    const start = new Date(year, m, 1 - startDay);

    const cells: {
      date: Date;
      inMonth: boolean;
      key: string;
    }[] = [];

    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);

      cells.push({
        date: d,
        inMonth: d.getMonth() === m,
        key: formatDate(d),
      });
    }

    return cells;
  }, [month]);

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <h1>My Schedule</h1>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
          ←
        </button>

        <strong style={{ fontSize: 18, minWidth: 200 }}>{monthLabel}</strong>

        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
          →
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
        {WEEKDAYS.map((d) => (
          <div key={d} style={{ fontWeight: 700 }}>
            {d}
          </div>
        ))}

        {days.map((d) => (
          <button
            key={d.key}
            onClick={() => router.push(`/dashboard/schedule/${d.key}`)}
            style={{
              height: 80,
              borderRadius: 10,
              border: "1px solid #e5e7eb",
              background: d.inMonth ? "white" : "#f3f4f6",
              opacity: d.inMonth ? 1 : 0.5,
              textAlign: "left",
              padding: 8,
              cursor: "pointer",
            }}
          >
            <strong>{d.date.getDate()}</strong>
          </button>
        ))}
      </div>
    </main>
  );
}
