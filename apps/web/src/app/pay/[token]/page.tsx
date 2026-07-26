import { notFound } from "next/navigation";
import { apiGet, ApiError } from "@/lib/api";
import type { BookingDTO } from "@tgs/shared";
import { MockCheckout } from "@/components/MockCheckout";
import { CenteredMessage, Notice } from "@/components/ui";
import styles from "./page.module.css";

export default async function MockCheckoutPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  let signup: BookingDTO;
  try {
    signup = await apiGet<BookingDTO>(`/api/bookings/${token}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  if (signup.cancelled) notFound();

  if (signup.paymentStatus !== "UNPAID") {
    return (
      <CenteredMessage>
        <Notice>This booking has already been paid.</Notice>
      </CenteredMessage>
    );
  }

  return (
    <div className={styles.checkoutWrap}>
      <MockCheckout token={token} eventTitle={signup.eventTitle} amount={signup.price ?? 0} />
    </div>
  );
}
