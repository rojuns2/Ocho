"use client";

import { useMemo, useState } from "react";
import styles from "./employees.module.css";

type EmployeeRow = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  is_active: boolean;
};

function fullName(e: EmployeeRow) {
  const name = `${e.first_name ?? ""} ${e.last_name ?? ""}`.trim();
  return name || "—";
}

function toCsvValue(v: string) {
  // Escape quotes for CSV
  const s = v ?? "";
  const escaped = s.replace(/"/g, '""');
  return `"${escaped}"`;
}

export default function EmployeesClient({
  initialEmployees,
}: {
  initialEmployees: EmployeeRow[];
}) {
  const [rows, setRows] = useState<EmployeeRow[]>(initialEmployees);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // ✅ A–Z sort by display name
  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => fullName(a).localeCompare(fullName(b)));
    return copy;
  }, [rows]);

  const toggleActive = async (id: string, next: boolean) => {
    setErr(null);
    setSavingId(id);

    // optimistic update
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, is_active: next } : r)));

    try {
      const res = await fetch(`/api/admin/employees/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: next }),
      });

      const contentType = res.headers.get("content-type") || "";
      const payload = contentType.includes("application/json")
        ? await res.json()
        : { error: await res.text() };

      if (!res.ok) {
        // revert if failed
        setRows((prev) =>
          prev.map((r) => (r.id === id ? { ...r, is_active: !next } : r))
        );
        setErr(payload?.error ?? "Failed to update employee.");
        return;
      }
    } catch (e: any) {
      setRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, is_active: !next } : r))
      );
      setErr(e?.message ?? "Request failed.");
    } finally {
      setSavingId(null);
    }
  };

  const exportCsv = () => {
    const header = ["Name", "Email", "Phone", "Status"];
    const lines = [header.map(toCsvValue).join(",")];

    for (const e of sorted) {
      const line = [
        fullName(e),
        e.email ?? "",
        e.phone ?? "",
        e.is_active ? "Active" : "Inactive",
      ];
      lines.push(line.map(toCsvValue).join(","));
    }

    const csv = lines.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `employees_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className={styles.toolbar}>
        <button type="button" className={styles.primaryBtn} onClick={exportCsv}>
          Export to Excel
        </button>
      </div>

      {err && <p className={styles.error}>{err}</p>}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th style={{ width: 220 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((e) => (
              <tr key={e.id}>
                <td>{fullName(e)}</td>
                <td>{e.email ?? "—"}</td>
                <td>{e.phone ?? "—"}</td>
                <td>
                  <div className={styles.statusCell}>
                    <span
                      className={e.is_active ? styles.statusActive : styles.statusInactive}
                    >
                      {e.is_active ? "Active" : "Inactive"}
                    </span>

                    <button
                      type="button"
                      className={styles.toggleBtn}
                      onClick={() => toggleActive(e.id, !e.is_active)}
                      disabled={savingId === e.id}
                      title="Toggle Active/Inactive"
                    >
                      {savingId === e.id
                        ? "Saving..."
                        : e.is_active
                        ? "Deactivate"
                        : "Activate"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {sorted.length === 0 && (
              <tr>
                <td colSpan={4} className={styles.empty}>
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
