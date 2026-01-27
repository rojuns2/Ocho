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

  // delete modal state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AptRow | null>(null);

  const load = async () => {
    setLoading(true);
    setErr(null);

    try {
      const res = await fetch("/api/admin/apartments/list", { method: "GET" });

      // safer JSON handling (prevents <!DOCTYPE ...> crash)
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const text = await res.text();
        throw new Error(
          `API did not return JSON. Status ${res.status}. Got: ${text.slice(0, 80)}...`
        );
      }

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

  const openDelete = (row: AptRow) => {
    setDeleteTarget(row);
    setConfirmText("");
    setConfirmOpen(true);
  };

  const closeDelete = () => {
    setConfirmOpen(false);
    setDeleteTarget(null);
    setConfirmText("");
  };

  const doDelete = async () => {
    if (!deleteTarget) return;

    setLoading(true);
    setErr(null);

    try {
      const res = await fetch(`/api/admin/apartments/${deleteTarget.id}`, {
        method: "DELETE",
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const text = await res.text();
        throw new Error(
          `API did not return JSON. Status ${res.status}. Got: ${text.slice(0, 80)}...`
        );
      }

      const data = await res.json();

      if (!res.ok) {
        setErr(data?.error ?? "Failed to delete apartment.");
        setLoading(false);
        return;
      }

      // remove deleted row locally
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      closeDelete();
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
                <th style={{ width: 180 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{new Date(r.created_at).toLocaleString()}</td>
                  <td>
                    <div className={styles.rowActions}>
                      <Link
                        className={styles.smallBtn}
                        href={`/dashboard/apartments/${r.id}/edit`}
                      >
                        Edit
                      </Link>

                      <button
                        className={styles.dangerBtn}
                        onClick={() => openDelete(r)}
                        disabled={loading}
                        type="button"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {rows.length === 0 && (
                <tr>
                  <td colSpan={3} className={styles.empty}>
                    No apartments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation modal */}
      {confirmOpen && deleteTarget && (
        <div className={styles.modalOverlay} onClick={closeDelete}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Delete Apartment</h3>
            <p className={styles.modalText}>
              This will permanently delete <b>{deleteTarget.name}</b>.
              <br />
              Type <b>CONFIRM</b> to continue.
            </p>

            <input
              className={styles.modalInput}
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type CONFIRM"
              autoFocus
            />

            <div className={styles.modalActions}>
              <button
                className={styles.secondaryBtn}
                type="button"
                onClick={closeDelete}
              >
                Cancel
              </button>

              <button
                className={styles.dangerBtn}
                type="button"
                disabled={confirmText !== "CONFIRM" || loading}
                onClick={doDelete}
              >
                {loading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
