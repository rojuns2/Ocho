"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./edit.module.css";

export default function EditApartmentClient({ id }: { id: string }) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // load apartment
  useEffect(() => {
    // ✅ Guard: never call API with undefined/empty id
    if (!id || id === "undefined") {
      setErr("Missing apartment id in route.");
      setLoading(false);
      return;
    }

    const run = async () => {
      setLoading(true);
      setErr(null);

      try {
        const res = await fetch(`/api/admin/apartments/${id}`, { method: "GET" });

        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          const text = await res.text();
          throw new Error(
            `API did not return JSON. Status ${res.status}. Got: ${text.slice(
              0,
              80
            )}...`
          );
        }

        const data = await res.json();
        if (!res.ok) {
          setErr(data?.error ?? "Failed to load apartment.");
          setLoading(false);
          return;
        }

        setName(data?.apartment?.name ?? "");
      } catch (e: any) {
        setErr(e?.message ?? "Request failed.");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [id]);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);

    // ✅ Guard here too
    if (!id || id === "undefined") {
      setErr("Missing apartment id in route.");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch(`/api/admin/apartments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const text = await res.text();
        throw new Error(
          `API did not return JSON. Status ${res.status}. Got: ${text.slice(
            0,
            80
          )}...`
        );
      }

      const data = await res.json();
      if (!res.ok) {
        setErr(data?.error ?? "Failed to update apartment.");
        setSaving(false);
        return;
      }

      router.push("/dashboard/apartments");
    } catch (e: any) {
      setErr(e?.message ?? "Request failed.");
    } finally {
      setSaving(false);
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

      {loading ? (
        <p>Loading...</p>
      ) : err ? (
        <p className={styles.error}>{err}</p>
      ) : (
        <form className={styles.form} onSubmit={onSave}>
          <label className={styles.label}>Apartment Name</label>
          <input
            className={styles.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {err && <p className={styles.error}>{err}</p>}

          <button className={styles.primaryBtn} disabled={saving} type="submit">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}
    </main>
  );
}
