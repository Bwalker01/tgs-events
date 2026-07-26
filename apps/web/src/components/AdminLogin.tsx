"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, TextInput, Button } from "@/components/ui";
import styles from "./AdminLogin.module.css";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Incorrect password");
      return;
    }
    router.refresh();
  }

  return (
    <Card className={styles.card}>
      <form onSubmit={submit}>
        <div className={styles.title}>Staff sign-in</div>
        <div className={styles.subtitle}>Shop-owner admin access only.</div>
        <TextInput
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          autoFocus
          className={styles.field}
        />
        {error && <div className={styles.error}>{error}</div>}
        <Button type="submit" fullWidth disabled={busy}>
          {busy ? "Checking…" : "Sign in"}
        </Button>
      </form>
    </Card>
  );
}
