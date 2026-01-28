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
  return `${e.first_name ?? ""} ${e.last_name ?? ""}`.trim() || "—";
}

function csvEscape(v: string) {
  const s = v ?? "";
  return `"${s.replace(/"/g, '""')}"`;
}

export default function EmployeesClient({
  initialEmployees,
}: {
  initialEmployees: EmployeeRow[];
}) {
  const [rows, setRows] = useState<EmployeeRow[]>(initialEmployees);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // ✅ Sort A–Z by full name
  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => fullName(a).localeCompare(fullName(b)));
  }, [rows]);

  const exportCsv = () => {
    const header = ["Name", "Email", "Phone", "Status"];
    const lines = [header.map(csvEscape).join(",")];

    for (const e of sorted) {
      lines.push(
        [
          fullName(e),
          e.email ?? "",
          e.phone ?? "",
          e.is_active ? "Active" : "Inactive",
        ]
          .map(csvEscape)
          .join(",")
      );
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

  const toggleActive = async (id: string, next: boolean) => {
    setErr(null);
    setSavingId(id);

    // optimistic
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, is_active: next } : r)));

    try {
      const res = await fetch(`/api/admin/employees/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: next }),
      });

      const ct = res.headers.get("content-type") || "";
      const payload = ct.includes("application/json")
        ? await res.json()
        : { error: await res.text() };

      if (!res.ok) {
        // revert
        setRows((prev) =>
          prev.map((r) => (r.id === id ? { ...r, is_active: !next } : r))
        );
        setErr(payload?.error ?? "Failed to update employee.");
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

  return (
    <>
      {/* Hidden export trigger so the page top button can submit it */}
      <form
        id="__export_employees_form"
        onSubmit={(e) => {
          e.preventDefault();
          exportCsv();
        }}
      />

      {err && <p className={styles.error}>{err}</p>}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th style={{ width: 260 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((e) => (
              <tr
                key={e.id}
                className={styles.clickRow}
                role="link"
                tabIndex={0}
                onClick={() => window.location.assign(`/dashboard/employees/${e.id}`)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    window.location.assign(`/dashboard/employees/${e.id}`);
                  }
                }}
              >

                <td>
                  <span className={styles.nameLink}>{fullName(e)}</span>
                </td>
                <td>{e.email ?? "—"}</td>
                <td>{e.phone ?? "—"}</td>
                <td>
                  <div className={styles.statusCell} onClick={(ev) => ev.stopPropagation()}>
                    <span className={e.is_active ? styles.statusActive : styles.statusInactive}>
                      {e.is_active ? "Active" : "Inactive"}
                    </span>

                    <button
                      type="button"
                      className={styles.toggleBtn}
                      onClick={() => toggleActive(e.id, !e.is_active)}
                      disabled={savingId === e.id}
                    >
                      {savingId === e.id ? "Saving..." : e.is_active ? "Deactivate" : "Activate"}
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
