"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./apartments.module.css";

type AptRow = {
  id: string;
  name: string;
  created_at: string;
};

export default function ApartmentsClient() {
  const [rows, setRows] = useState<AptRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  const load = async () => {
    setLoading(true);
    setErr(null);

    try {
      const res = await fetch("/api/admin/apartments/list", { method: "GET" });
      const data = await res.json();

      if (!res.ok) {
        setErr(data?.error ?? "Failed to load apartments.");
        setLoading(false);
        return;
      }

      setRows(data.apartments ?? []);
      setShown(true);
    } catch (e: any) {
      setErr(e?.message ?? "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Apartments</h1>

      <div className={styles.actions}>
        <Link href="/dashboard" className={styles.secondaryBtn}>
          Go Back
        </Link>

        <button className={styles.primaryBtn} onClick={load} disabled={loading}>
          {loading ? "Loading..." : "Show All Apartments"}
        </button>

        <Link href="/dashboard/apartments/new" className={styles.primaryBtn}>
          Add New Apartment
        </Link>
      </div>

      {err && <p className={styles.error}>{err}</p>}

      {shown && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{new Date(r.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={2} className={styles.empty}>
                    No apartments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
