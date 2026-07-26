"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button } from "@/components/ui";
import styles from "./MockCheckout.module.css";

export function MockCheckout({
  token,
  eventTitle,
  amount,
}: {
  token: string;
  eventTitle: string;
  amount: number;
}) {
  const router = useRouter();
  const [paying, setPaying] = useState(false);

  async function pay() {
    setPaying(true);
    await fetch(`/api/bookings/${token}/pay`, { method: "POST" });
    router.push(`/b/${token}?new=1`);
  }

  return (
    <Card className={styles.card}>
      <div className={styles.label}>MOCK SUMUP HOSTED CHECKOUT</div>
      <div className={styles.eventTitle}>{eventTitle}</div>
      <div className={styles.amount}>£{amount}</div>
      <div className={styles.disclaimer}>
        This is a placeholder for the real SumUp hosted checkout — no card details are collected
        here. Wire up SUMUP_API_KEY / SUMUP_MERCHANT_CODE in lib/sumup.ts to go live.
      </div>
      <Button fullWidth disabled={paying} onClick={pay}>
        {paying ? "Processing…" : "Simulate successful payment"}
      </Button>
    </Card>
  );
}
