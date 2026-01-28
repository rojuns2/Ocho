import Link from "next/link";
import { requireManager } from "@/lib/auth/requireManager";
import styles from "./employees.module.css";

type EmployeeRow = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  is_active: boolean;
};

export default async function EmployeesPage() {
  const { supabase } = await requireManager();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, email, phone, is_active, role")
    .eq("role", "employee")
    .order("first_name", { ascending: true });

  const employees = (data ?? []) as EmployeeRow[];

  return (
    <main className={styles.container}>
      <div className={styles.topRow}>
        <Link href="/dashboard" className={styles.secondaryBtn}>
          ← Back
        </Link>
      </div>

      <h1 className={styles.title}>Employees</h1>
      <p className={styles.subTitle}>View all employees (read-only)</p>

      {error && <p className={styles.error}>Failed to load employees: {error.message}</p>}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th style={{ width: 140 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => {
              const name = `${e.first_name ?? ""} ${e.last_name ?? ""}`.trim() || "—";
              return (
                <tr key={e.id}>
                  <td>{name}</td>
                  <td>{e.email ?? "—"}</td>
                  <td>{e.phone ?? "—"}</td>
                  <td>
                    <span
                      className={
                        e.is_active ? styles.statusActive : styles.statusInactive
                      }
                    >
                      {e.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              );
            })}

            {employees.length === 0 && (
              <tr>
                <td colSpan={4} className={styles.empty}>
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
