"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function dateKey(d: Date) {
  // Key based on local date only (no time)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function MyScheduleCalendar() {
  const router = useRouter();

  // Capture "today" once per render and compare using a string key (most reliable)
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => dateKey(today), [today]);

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const monthLabel = useMemo(() => {
    return month.toLocaleString(undefined, { month: "long", year: "numeric" });
  }, [month]);

  const days = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();

    const firstOfMonth = new Date(year, m, 1);
    const firstWeekday = firstOfMonth.getDay(); // 0=Sun

    // Start from Sunday of the first week shown
    const start = new Date(year, m, 1 - firstWeekday);

    const cells: Array<{
      date: Date;
      inMonth: boolean;
      key: string;
      dayNum: number;
    }> = [];

    for (let i = 0; i < 42; i++) {
      // Create a fresh local date for each cell
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      cells.push({
        date: d,
        inMonth: d.getMonth() === m,
        key: dateKey(d),
        dayNum: d.getDate(),
      });
    }

    return cells;
  }, [month]);

  const prevMonth = () =>
    setMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));

  const nextMonth = () =>
    setMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));

  const goToday = () => {
    const now = new Date();
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16 }}>
      <h1>My Schedule</h1>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <button
          type="button"
          onClick={prevMonth}
          style={{
            padding: "6px 10px",
            borderRadius: 8,
            border: "1px solid #ccc",
            background: "white",
            cursor: "pointer",
          }}
        >
          ←
        </button>

        <strong style={{ fontSize: 18, minWidth: 200 }}>{monthLabel}</strong>

        <button
          type="button"
          onClick={nextMonth}
          style={{
            padding: "6px 10px",
            borderRadius: 8,
            border: "1px solid #ccc",
            background: "white",
            cursor: "pointer",
          }}
        >
          →
        </button>

        <button
          type="button"
          onClick={goToday}
          style={{
            marginLeft: 8,
            padding: "6px 10px",
            borderRadius: 8,
            border: "1px solid #ccc",
            background: "white",
            cursor: "pointer",
            fontWeight: 700,
          }}
        >
          Today
        </button>

        {/* Debug helper (remove later). This will confirm what the app thinks "today" is. */}
        <span style={{ marginLeft: "auto", color: "#6b7280", fontSize: 12 }}>
          Today: {todayKey}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
        {WEEKDAYS.map((d) => (
          <div key={d} style={{ fontWeight: 700 }}>
            {d}
          </div>
        ))}

        {days.map((cell) => {
          const isToday = cell.key === todayKey;

          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => router.push(`/dashboard/schedule/${cell.key}`)}
              style={{
                height: 80,
                borderRadius: 10,
                border: isToday ? "2px solid #3b82f6" : "1px solid #e5e7eb",
                background: isToday
                  ? "#eff6ff"
                  : cell.inMonth
                  ? "white"
                  : "#f3f4f6",
                opacity: cell.inMonth ? 1 : 0.5,
                textAlign: "left",
                padding: 8,
                cursor: "pointer",
              }}
              title={cell.key}
            >
              <strong>{cell.dayNum}</strong>
            </button>
          );
        })}
      </div>
    </main>
  );
}
