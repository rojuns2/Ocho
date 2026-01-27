"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./new.module.css";

export default function NewApartmentForm() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setErr(null);

    try {
      const res = await fetch("/api/admin/apartments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErr(data?.error ?? "Failed to create apartment.");
        setLoading(false);
        return;
      }

      setMsg("Apartment created.");
      setName("");
    } catch (e: any) {
      setErr(e?.message ?? "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Add New Apartment</h1>

      <div className={styles.actions}>
        <Link href="/dashboard/apartments" className={styles.secondaryBtn}>
          Go Back
        </Link>
      </div>

      <form className={styles.form} onSubmit={onSubmit}>
        <label className={styles.label}>Apartment Name</label>
        <input
          className={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        {err && <p className={styles.error}>{err}</p>}
        {msg && <p className={styles.success}>{msg}</p>}

        <button className={styles.primaryBtn} disabled={loading} type="submit">
          {loading ? "Saving..." : "Create"}
        </button>
      </form>
    </main>
  );
}
