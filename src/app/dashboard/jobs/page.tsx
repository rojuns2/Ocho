import Link from "next/link";
import styles from "./jobs.module.css";
import { requireManager } from "@/lib/auth/requireManager";

export default async function JobsDashboardPage() {
  await requireManager();

  return (
    <main className={styles.container}>
      <div className={styles.topRow}>
        <Link href="/dashboard" className={styles.secondaryBtn}>
          ← Back
        </Link>
      </div>

      <h1 className={styles.title}>Jobs</h1>
      <p className={styles.subTitle}>Choose a view</p>

      <div className={styles.grid}>
        <Link href="/dashboard/jobs/current" className={styles.cardBtn}>
          Current Jobs
        </Link>

        <Link href="/dashboard/jobs/pending-approval" className={styles.cardBtn}>
          Pending Approval
        </Link>

        <Link href="/dashboard/jobs/review-submissions" className={styles.cardBtn}>
          Review Submissions
        </Link>

        <Link href="/dashboard/jobs/all" className={styles.cardBtn}>
          All Jobs
        </Link>
      </div>
    </main>
  );
}
