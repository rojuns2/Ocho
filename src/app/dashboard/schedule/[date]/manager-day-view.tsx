"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./manager-day.module.css";

type TodoItem = {
  id: string;
  title: string;
  subtitle: string;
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

export default function ManagerDayView({ date }: { date: string }) {
  const router = useRouter();

  // show "Today's date" like you asked (not the selected date)
  const todayText = useMemo(() => formatToday(), []);

  // starter sample items (you can replace later with DB)
  const [items, setItems] = useState<TodoItem[]>([
    {
      id: "1",
      title: "Palm Gardens — Apt 1A",
      subtitle: "Assign to Marcelo • 8:00 AM",
      done: false,
    },
    {
      id: "2",
      title: "Sunset Apartments — Apt 102",
      subtitle: "Check materials • 10:30 AM",
      done: false,
    },
    {
      id: "3",
      title: "Oak View Complex — Apt A",
      subtitle: "Approve submission • 1:00 PM",
      done: false,
    },
  ]);

  const toggle = (id: string) => {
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

        {/* optional: keep the selected schedule day visible (small) */}
        <div className={styles.badge}>
          Schedule day: <span className={styles.badgeStrong}>{date}</span>
        </div>
      </div>

      <section className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>To-Do List</h2>
        </div>

        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.row}>
              <button
                type="button"
                className={item.done ? styles.dotDone : styles.dot}
                onClick={() => toggle(item.id)}
                aria-label="Toggle complete"
              />

              <div className={styles.textBlock}>
                <div className={item.done ? styles.rowTitleDone : styles.rowTitle}>
                  {item.title}
                </div>
                <div className={styles.rowMeta}>{item.subtitle}</div>
              </div>

              <button
                type="button"
                className={item.done ? styles.actionDone : styles.action}
                onClick={() => toggle(item.id)}
              >
                {item.done ? "Done" : "Mark done"}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
