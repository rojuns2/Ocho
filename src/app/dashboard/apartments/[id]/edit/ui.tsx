"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./edit.module.css";

export default function EditApartmentClient({
  id,
  initialName,
}: {
  id: string;
  initialName: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    setMsg(null);

    try {
      const res = await fetch(`/api/admin/apartments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErr(data?.error ?? "Failed to update apartment.");
        setLoading(false);
        return;
      }

      setMsg("Saved.");
      // go back to list after a short moment
      router.push("/dashboard/apartments");
    } catch (e: any) {
      setErr(e?.message ?? "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Edit Apartment</h1>

      <div className={styles.actions}>
        <Link href="/dashboard/apartments" className={styles.secondaryBtn}>
          Go Back
        </Link>
      </div>

      <form className={styles.form} onSubmit={onSave}>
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
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </main>
  );
}
