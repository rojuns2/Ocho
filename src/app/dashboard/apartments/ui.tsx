"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "./apartments.module.css";

type AptRow = {
  id: string;
  name: string;
  created_at: string;
};

function toCSV(rows: AptRow[]) {
  // Excel-friendly CSV (with quotes escaped)
  const header = ["Name", "Created"].join(",");
  const lines = rows.map((r) => {
    const name = `"${String(r.name ?? "").replace(/"/g, '""')}"`;
    const created = `"${new Date(r.created_at).toLocaleString().replace(/"/g, '""')}"`;
    return [name, created].join(",");
  });
  return [header, ...lines].join("\n");
}

function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}

export default function ApartmentsClient() {
  const [rows, setRows] = useState<AptRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  // search state
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // delete modal state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AptRow | null>(null);

  const load = async () => {
    setLoading(true);
    setErr(null);

    try {
      const res = await fetch("/api/admin/apartments/list", { method: "GET" });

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

      const loadedRows: AptRow[] = data.apartments ?? [];

      // ✅ Always sort A → Z by name
      loadedRows.sort((a, b) =>
        (a.name ?? "").localeCompare(b.name ?? "", undefined, { sensitivity: "base" })
      );

      setRows(loadedRows);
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

  // ✅ Filtered + sorted view (sorted is already applied on load, but we keep it safe)
  const visibleRows = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const filtered = term
      ? rows.filter((r) => (r.name ?? "").toLowerCase().includes(term))
      : rows;

    return [...filtered].sort((a, b) =>
      (a.name ?? "").localeCompare(b.name ?? "", undefined, { sensitivity: "base" })
    );
  }, [rows, searchTerm]);

  const onSearch = () => {
    setSearchTerm(searchInput);
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearchTerm("");
  };

  const exportToExcel = () => {
    // Export what you're currently viewing (filtered list)
    const csv = toCSV(visibleRows);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCSV(`apartments_${stamp}.csv`, csv);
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

        {/* ✅ Export */}
        <button
          className={styles.secondaryBtn}
          onClick={exportToExcel}
          disabled={!shown || loading || visibleRows.length === 0}
          type="button"
        >
          Export to Excel
        </button>
      </div>

      {/* ✅ Search */}
      {shown && (
        <div style={{ display: "flex", gap: 10, alignItems: "center", margin: "14px 0" }}>
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search apartment name..."
            style={{ flex: 1, padding: 10, borderRadius: 6, border: "1px solid #ccc" }}
          />

          <button
            className={styles.primaryBtn}
            type="button"
            onClick={onSearch}
            disabled={loading}
          >
            Search
          </button>

          <button
            className={styles.secondaryBtn}
            type="button"
            onClick={clearSearch}
            disabled={loading}
          >
            Clear
          </button>
        </div>
      )}

      {err && <p className={styles.error}>{err}</p>}

      {shown && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name (A–Z)</th>
                <th>Created</th>
                <th style={{ width: 180 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r) => (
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

              {visibleRows.length === 0 && (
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
