"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import styles from "./dashboard.module.css";


export default function LogoutButton() {
  const router = useRouter();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const onLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <button className={styles.logoutButton} onClick={onLogout}>
      Logout
    </button>
  );
}
   