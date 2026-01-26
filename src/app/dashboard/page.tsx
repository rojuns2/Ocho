"use client";

import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();

  return (
    <main style={{ padding: 32 }}>
      <h1>Dashboard</h1>
      <p>You are logged in.</p>

      <div style={{ marginTop: 24 }}>
        <button
          onClick={() => router.push("/dashboard/users")}
          style={{
            backgroundColor: "black",
            color: "white",
            padding: "10px 16px",
            border: "none",
            cursor: "pointer",
          }}
        >
          Create User
        </button>
      </div>
    </main>
  );
}
