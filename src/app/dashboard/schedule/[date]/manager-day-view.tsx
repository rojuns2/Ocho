"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./day.module.css";

type Todo = {
  id: string;
  text: string;
  note: string;
  done: boolean;
  createdAt: number;
};

export default function ManagerDayView({ date }: { date: string }) {
  const router = useRouter();
  const prettyDate = useMemo(() => {
    const d = new Date(date + "T00:00:00");
    return d.toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [date]);

  const [newText, setNewText] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);

  const addTodo = () => {
    const text = newText.trim();
    if (!text) return;

    const t: Todo = {
      id: crypto.randomUUID(),
      text,
      note: "",
      done: false,
      createdAt: Date.now(),
    };

    setTodos((prev) => [t, ...prev]);
    setNewText("");
  };

  const toggle = (id: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const setNote = (id: string, note: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, note } : t)));
  };

  const remove = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.done));
  };

  return (
    <main className={styles.container}>
      <button className={styles.backBtn} onClick={() => router.back()}>
        ← Back
      </button>

      <h1 className={styles.title}>To-Do List</h1>
      <div className={styles.dateRow}>
        <span className={styles.dateText}>{prettyDate}</span>
        <span className={styles.badge}>Manager</span>
      </div>

      <div className={styles.addCard}>
        <label className={styles.label}>Add a task</label>
        <div className={styles.addRow}>
          <input
            className={styles.input}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="Example: Assign jobs to Marcelo and Rene"
            onKeyDown={(e) => {
              if (e.key === "Enter") addTodo();
            }}
          />
          <button className={styles.primaryBtn} type="button" onClick={addTodo}>
            Add
          </button>
        </div>

        <div className={styles.toolsRow}>
          <button className={styles.secondaryBtn} type="button" onClick={clearCompleted}>
            Clear completed
          </button>
        </div>
      </div>

      <div className={styles.listCard}>
        <h2 className={styles.sectionTitle}>Tasks</h2>

        {todos.length === 0 ? (
          <p className={styles.empty}>No tasks yet.</p>
        ) : (
          <ul className={styles.list}>
            {todos
              .slice()
              .sort((a, b) => Number(a.done) - Number(b.done) || b.createdAt - a.createdAt)
              .map((t) => (
                <li key={t.id} className={styles.item}>
                  <div className={styles.itemTop}>
                    <button
                      type="button"
                      className={t.done ? styles.checkDone : styles.check}
                      onClick={() => toggle(t.id)}
                      aria-label="Toggle complete"
                    />
                    <div className={styles.itemTextWrap}>
                      <div className={t.done ? styles.itemTextDone : styles.itemText}>
                        {t.text}
                      </div>

                      <input
                        className={styles.note}
                        value={t.note}
                        onChange={(e) => setNote(t.id, e.target.value)}
                        placeholder="Optional note (materials, address, etc.)"
                      />
                    </div>

                    <button
                      type="button"
                      className={styles.dangerBtn}
                      onClick={() => remove(t.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </div>
    </main>
  );
}
