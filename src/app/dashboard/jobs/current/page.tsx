import Link from "next/link";
import styles from "../jobs.module.css";
import { requireManager } from "@/lib/auth/requireManager";

export default async function CurrentJobsPage() {
  await requireManager();

  return (
    <main className={styles.container}>
      <div className={styles.topRow}>
        <Link href="/dashboard/jobs" className={styles.secondaryBtn}>
          ← Back
        </Link>
      </div>

      <h1 className={styles.title}>Current Jobs</h1>
      <p className={styles.subTitle}>Blank page for now.</p>
    </main>
  );
}
