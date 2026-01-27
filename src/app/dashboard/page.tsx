import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import styles from "./dashboard.module.css";
import LogoutButton from "./logout-button";

export default async function DashboardPage() {
  const supabase = await supabaseServer();

  const { data: auth, error: authErr } = await supabase.auth.getUser();
  if (authErr || !auth.user) redirect("/");

  const { data: me, error: meErr } = await supabase
    .from("profiles")
    .select("role, first_name, last_name")
    .eq("id", auth.user.id)
    .single();

  if (meErr || !me) redirect("/");

  const isManager = me.role === "manager";
  const fullName = `${me.first_name} ${me.last_name}`;

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>The Workshop Remodeling</h1>
      <p className={styles.welcome}>Welcome, {fullName}</p>

      <div className={styles.logout}>
        <LogoutButton />
      </div>

      {/* ✅ Visible to ALL users */}
      <div className={styles.actions}>
        <Link href="/dashboard/schedule" className={styles.button}>
          My Schedule
        </Link>

        {isManager && (
          <Link href="/dashboard/assign-schedule" className={styles.button}>
            Assign Schedule
          </Link>
        )}
      </div>

      {/* ✅ Manager-only admin actions */}
      {isManager && (
        <div className={styles.actions}>
          <Link href="/dashboard/jobs" className={styles.button}>
            Jobs
          </Link>

          <Link href="/dashboard/users" className={styles.button}>
            Add New Employee
          </Link>

          <Link href="/dashboard/apartments" className={styles.button}>
            Apartments
          </Link>
        </div>
      )}
    </main>
  );
}
