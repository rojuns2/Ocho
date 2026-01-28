"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function dateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function MyScheduleCalendar({
  baseHref,
  title,
}: {
  baseHref: string;
  title: string;
}) {
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => dateKey(today), [today]);

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const monthLabel = useMemo(
    () => month.toLocaleString(undefined, { month: "long", year: "numeric" }),
    [month]
  );

  const days = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();
    const firstOfMonth = new Date(year, m, 1);
    const start = new Date(year, m, 1 - firstOfMonth.getDay());

    return Array.from({ length: 42 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return {
        key: dateKey(d),
        dayNum: d.getDate(),
        inMonth: d.getMonth() === m,
      };
    });
  }, [month]);

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <h1>{title}</h1>

      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>←</button>
        <strong>{monthLabel}</strong>
        <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>→</button>
        <button onClick={() => setMonth(new Date(today.getFullYear(), today.getMonth(), 1))}>
          Today
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
        {WEEKDAYS.map((d) => (
          <strong key={d}>{d}</strong>
        ))}

        {days.map((cell) => (
          <Link
            key={cell.key}
            href={`${baseHref}/${cell.key}`}
            style={{
              height: 80,
              padding: 8,
              borderRadius: 8,
              border: cell.key === todayKey ? "2px solid #2563eb" : "1px solid #e5e7eb",
              background: cell.inMonth ? "#fff" : "#f3f4f6",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <strong>{cell.dayNum}</strong>
          </Link>
        ))}
      </div>
    </main>
  );
}
