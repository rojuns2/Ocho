"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./manager-day.module.css";

type TodoItem = {
  id: string;
  todo_date: string;
  title: string;
  todo_time: string;
  done: boolean;
  created_at: string;
};

function formatToday() {
  const now = new Date();
  return now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const TIME_OPTIONS: string[] = [
  "7:00 AM","7:30 AM","8:00 AM","8:30 AM","9:00 AM","9:30 AM",
  "10:00 AM","10:30 AM","11:00 AM","11:30 AM","12:00 PM","12:30 PM",
  "1:00 PM","1:30 PM","2:00 PM","2:30 PM","3:00 PM","3:30 PM",
  "4:00 PM","4:30 PM","5:00 PM",
];

export default function ManagerDayView({ date }: { date: string }) {
  const router = useRouter();
  const todayText = useMemo(() => formatToday(), []);

  const [items, setItems] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState<string>("8:00 AM");
  const [adding, setAdding] = useState(false);

  const load = async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/todos?date=${encodeURIComponent(date)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error ?? "Failed to load todos.");
      setItems(data.todos ?? []);
    } catch (e: any) {
      setErr(e?.message ?? "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const addItem = async () => {
    const title = newTitle.trim();
    if (!title) return;

    setAdding(true);
    setErr(null);

    try {
      const res = await fetch("/api/admin/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ todo_date: date, title, todo_time: newTime }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error ?? "Failed to add todo.");

      const todo: TodoItem = data.todo;
      setItems((prev) => [todo, ...prev]);

      setNewTitle("");
      setNewTime("8:00 AM");
    } catch (e: any) {
      setErr(e?.message ?? "Request failed.");
    } finally {
      setAdding(false);
    }
  };

  const toggleDone = async (id: string, nextDone: boolean) => {
    // optimistic UI
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, done: nextDone } : x)));

    try {
      const res = await fetch(`/api/admin/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: nextDone }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error ?? "Failed to update todo.");
    } catch (e: any) {
      // revert on failure
      setItems((prev) => prev.map((x) => (x.id === id ? { ...x, done: !nextDone } : x)));
      setErr(e?.message ?? "Request failed.");
    }
  };

  return (
    <main className={styles.page}>
      <button className={styles.backBtn} onClick={() => router.back()}>
        ← Back
      </button>

      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>To-Do List</h1>
          <p className={styles.subtitle}>Today • {todayText}</p>
        </div>

        <div className={styles.badge}>
          Schedule day: <span className={styles.badgeStrong}>{date}</span>
        </div>
      </div>

      <section className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>To-Do List</h2>
        </div>

        {/* ADD ROW */}
        <div className={styles.row}>
          <div className={styles.dotGhost} />

          <div className={styles.textBlock}>
            <input
              className={styles.titleInput}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Type what you have to do..."
              onKeyDown={(e) => {
                if (e.key === "Enter") addItem();
              }}
            />

            {/* ✅ ONLY TIME DROPDOWN (Assign removed) */}
            <div className={styles.metaRow}>
              <select
                className={styles.select}
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            className={styles.actionPrimary}
            type="button"
            onClick={addItem}
            disabled={adding || !newTitle.trim()}
          >
            {adding ? "Adding..." : "Add"}
          </button>
        </div>

        {err && <div className={styles.errorRow}>{err}</div>}

        {loading ? (
          <div className={styles.emptyRow}>Loading…</div>
        ) : items.length === 0 ? (
          <div className={styles.emptyRow}>No items yet. Add one above.</div>
        ) : (
          <ul className={styles.list}>
            {items.map((item) => (
              <li key={item.id} className={styles.row}>
                <button
                  type="button"
                  className={item.done ? styles.dotDone : styles.dot}
                  onClick={() => toggleDone(item.id, !item.done)}
                  aria-label="Toggle complete"
                />

                <div className={styles.textBlock}>
                  <div className={item.done ? styles.rowTitleDone : styles.rowTitle}>
                    {item.title}
                  </div>
                  <div className={styles.rowMeta}>{item.todo_time}</div>
                </div>

                <button
                  type="button"
                  className={item.done ? styles.actionDone : styles.action}
                  onClick={() => toggleDone(item.id, !item.done)}
                >
                  Done
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
