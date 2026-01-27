"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function formatDateKey(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ScheduleCalendar() {
  const router = useRouter();

  // current "view" month
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const monthLabel = useMemo(() => {
    return viewDate.toLocaleString(undefined, { month: "long", year: "numeric" });
  }, [viewDate]);

  const { cells, todayKey } = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const firstWeekday = firstDay.getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = new Date();
    const todayKey = formatDateKey(today);

    // We render 42 cells (6 weeks x 7 days)
    const cells: Array<{
      date: Date;
      inMonth: boolean;
      key: string;
    }> = [];

    // start from the Sunday before (or same day as) the 1st
    const start = new Date(year, month, 1 - firstWeekday);

    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);

      cells.push({
        date: d,
        inMonth: d.getMonth() === month,
        key: formatDateKey(d),
      });
    }

    return { cells, todayKey };
  }, [viewDate]);

  const prevMonth = () => {
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  const openDay = (dateKey: string) => {
    router.push(`/dashboard/schedule/${dateKey}`);
  };

  return (
    <main style={{ maxWidth: 950, margin: "40px auto", padding: 16 }}>
      <h1 style={{ marginBottom: 8 }}>My Schedule</h1>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <button
          type="button"
          onClick={prevMonth}
          style={{
            padding: "8px 12px",
            borderRadius: 8,
            border: "1px solid #ccc",
            background: "white",
            cursor: "pointer",
          }}
        >
          ←
        </button>

        <div style={{ fontWeight: 700, fontSize: 18, minWidth: 220 }}>
          {monthLabel}
        </div>

        <button
          type="button"
          onClick={nextMonth}
          style={{
            padding: "8px 12px",
            borderRadius: 8,
            border: "1px solid #ccc",
            background: "white",
            cursor: "pointer",
          }}
        >
          →
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 8,
        }}
      >
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            style={{
              fontWeight: 700,
              padding: "8px 10px",
              color: "#374151",
            }}
          >
            {w}
          </div>
        ))}

        {cells.map((c) => {
          const isToday = c.key === todayKey;

          return (
            <button
              key={c.key}
              type="button"
              onClick={() => openDay(c.key)}
              style={{
                textAlign: "left",
                padding: 10,
                height: 86,
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                background: c.inMonth ? "white" : "#f3f4f6",
                cursor: "pointer",
                opacity: c.inMonth ? 1 : 0.6,
                outline: isToday ? "2px solid #3b82f6" : "none",
              }}
              title={c.key}
            >
              <div style={{ fontWeight: 700 }}>{c.date.getDate()}</div>
              {/* Aquí después pondremos tareas/turnos */}
            </button>
          );
        })}
      </div>
    </main>
  );
}
