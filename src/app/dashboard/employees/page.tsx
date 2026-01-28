import Link from "next/link";
import { requireManager } from "@/lib/auth/requireManager";
import styles from "./employees.module.css";

export default async function EmployeesPage() {
  await requireManager();

  return (
    <main className={styles.container}>
      <div className={styles.topRow}>
        <Link href="/dashboard" className={styles.secondaryBtn}>
          ← Back
        </Link>

        <Link href="/dashboard/users" className={styles.primaryBtn}>
          Add New Employee
        </Link>
      </div>

      <h1 className={styles.title}>Employees</h1>
      <p className={styles.subTitle}>
        Manage employees and access.
      </p>

      {/* Employee list will go here later */}
    </main>
  );
}
