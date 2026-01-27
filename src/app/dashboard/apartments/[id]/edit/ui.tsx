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

  // Load apartment
  useEffect(() => {
    if (!id || id === "undefined") {
      setErr("Missing apartment id in route.");
      setLoading(false);
      return;
    }

    const run = async () => {
      setLoading(true);
      setErr(null);

      try {
        const res = await fetch(`/api/admin/apartments/${id}`, {
          method: "GET",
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
          setErr(data?.error ?? "Failed to load apartment.");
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

  // Save changes
  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);

    try {
      const res = await fetch(`/api/admin/apartments/${id}`, {
        method: "PUT", // ✅ FIX: API supports PUT (not PATCH)
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });

      const contentType = res.headers.get("content-type") || "";
      const payload = contentType.includes("application/json")
        ? await res.json()
        : { error: await res.text() };

      if (!res.ok) {
        setErr(payload?.error ?? "Failed to update apartment.");
        return;
      }

      // Success → back to list
      router.push("/dashboard/apartments?refresh=1");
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

          <button
            className={styles.primaryBtn}
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}
    </main>
  );
}
