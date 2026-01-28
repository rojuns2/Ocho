import Link from "next/link";
import { requireManager } from "@/lib/auth/requireManager";
import styles from "./employee.module.css";

export const dynamic = "force-dynamic";

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireManager();
  const { id } = await params;

  return (
    <main className={styles.container}>
      <Link href="/dashboard/employees" className={styles.secondaryBtn}>
        ← Back
      </Link>

      <h1 className={styles.title}>Employee</h1>
      <p className={styles.subTitle}>Employee ID: {id}</p>

      <div className={styles.card}>
        {/* Empty for now */}
      </div>
    </main>
  );
}
