import Link from "next/link";
import { requireManager } from "@/lib/auth/requireManager";
import styles from "./employees.module.css";
import EmployeesClient from "./ui";

export const dynamic = "force-dynamic";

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
    .eq("role", "employee");

  const employees = (data ?? []) as EmployeeRow[];

  return (
    <main className={styles.container}>
      <div className={styles.topRow}>
        <Link href="/dashboard" className={styles.secondaryBtn}>
          ← Back
        </Link>

        <button className={styles.primaryBtn} form="__export_employees_form" type="submit">
          Export to Excel
        </button>
      </div>

      <h1 className={styles.title}>Employees</h1>
      <p className={styles.subTitle}>Sorted A–Z. Toggle Active/Inactive.</p>

      {error && <p className={styles.error}>Failed to load employees: {error.message}</p>}

      <EmployeesClient initialEmployees={employees} />
    </main>
  );
}
