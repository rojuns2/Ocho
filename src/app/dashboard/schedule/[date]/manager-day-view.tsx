"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./manager-day.module.css";

type TodoType = "Assign" | "Call" | "Inspect" | "Approve" | "Other";

type TodoItem = {
  id: string;
  title: string;
  type: TodoType;
  time: string; // "08:00 AM"
  done: boolean;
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

const TYPE_OPTIONS: TodoType[] = ["Assign", "Call", "Inspect", "Approve", "Other"];

const TIME_OPTIONS: string[] = [
  "7:00 AM",
  "7:30 AM",
  "8:00 AM",
  "8:30 AM",
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
  "5:00 PM",
];

export default function ManagerDayView({ date }: { date: string }) {
  const router = useRouter();
  const todayText = useMemo(() => formatToday(), []);

  // saved items (blank to start)
  const [items, setItems] = useState<TodoItem[]>([]);

  // new item inputs (top row)
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<TodoType>("Assign");
  const [newTime, setNewTime] = useState<string>("8:00 AM");

  const addItem = () => {
    const title = newTitle.trim();
    if (!title) return;

    const next: TodoItem = {
      id: crypto.randomUUID(),
      title,
      type: newType,
      time: newTime,
      done: false,
    };

    setItems((prev) => [next, ...prev]);
    setNewTitle("");
    setNewType("Assign");
    setNewTime("8:00 AM");
  };

  const toggleDone = (id: string) => {
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, done: !x.done } : x))
    );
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

        {/* ADD ROW (blank, like your example) */}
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

            <div className={styles.metaRow}>
              <select
                className={styles.select}
                value={newType}
                onChange={(e) => setNewType(e.target.value as TodoType)}
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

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

          <button className={styles.actionPrimary} type="button" onClick={addItem}>
            Add
          </button>
        </div>

        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.row}>
              <button
                type="button"
                className={item.done ? styles.dotDone : styles.dot}
                onClick={() => toggleDone(item.id)}
                aria-label="Toggle complete"
              />

              <div className={styles.textBlock}>
                <div className={item.done ? styles.rowTitleDone : styles.rowTitle}>
                  {item.title}
                </div>
                <div className={styles.rowMeta}>
                  {item.type} • {item.time}
                </div>
              </div>

              <button
                type="button"
                className={item.done ? styles.actionDone : styles.action}
                onClick={() => toggleDone(item.id)}
              >
                Done
              </button>
            </li>
          ))}
        </ul>

        {items.length === 0 && (
          <div className={styles.emptyRow}>No items yet. Add one above.</div>
        )}
      </section>
    </main>
  );
}
