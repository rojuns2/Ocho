"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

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
  const router = useRouter(); // ✅ THIS IS THE KEY FIX

  const today = useMemo(() => new Date(), []);
  const todayKey = dateKey(today);

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const days = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();
    const start = new Date(year, m, 1 - new Date(year, m, 1).getDay());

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

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
        {WEEKDAYS.map((d) => (
          <strong key={d}>{d}</strong>
        ))}

        {days.map((cell) => {
          const isToday = cell.key === todayKey;

          return (
          <div
            key={cell.key}
            role="button"
            tabIndex={0}
            onPointerDownCapture={(e) => {
              // capture-phase: runs even if parents stop bubble clicks
              e.preventDefault();
              e.stopPropagation();

              const url = `${baseHref}/${cell.key}`;
              console.log("CAPTURE NAV:", url);

              // using location guarantees navigation even if Next router gets interfered with
              window.location.href = url;
            }}
            style={{
              position: "relative",
              zIndex: 50,              // stay above overlays
              pointerEvents: "auto",   // ensure it can receive clicks
              height: 80,
              padding: 8,
              borderRadius: 8,
              border: isToday ? "2px solid #2563eb" : "1px solid #e5e7eb",
              background: cell.inMonth ? "#fff" : "#f3f4f6",
              cursor: "pointer",
              userSelect: "none",
            }}
            title={cell.key}
          >
            <strong>{cell.dayNum}</strong>
          </div>

          );
        })}
      </div>
    </main>
  );
}

