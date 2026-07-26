"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, ButtonLink, Dot } from "@/components/ui";
import styles from "./ManageBooking.module.css";

type Attendee = { id: string; name: string };
type PaymentStatus = "UNPAID" | "PAID_ONLINE" | "PAID_IN_STORE";

type Booking = {
  eventTitle: string;
  fullDate: string;
  time: string;
  primaryName: string;
  attendees: Attendee[];
  paymentStatus: PaymentStatus;
  priced: boolean;
  cancelled: boolean;
};

// Not a reusable Tag: this status banner's "cancelled" grey doesn't map to
// any shared tone, and the colour lives on the whole row (not a small
// pill), so it stays bespoke rather than being forced through Tag.
function statusDisplay(status: PaymentStatus, cancelled: boolean, priced: boolean) {
  if (cancelled) return { label: "Cancelled", rowClassName: styles.statusCancelled };
  if (!priced) return { label: "Confirmed · free", rowClassName: styles.statusFree };
  if (status === "UNPAID") return { label: "Unpaid", rowClassName: styles.statusUnpaid };
  if (status === "PAID_ONLINE") return { label: "Paid online", rowClassName: styles.statusPaid };
  return { label: "Paid in store", rowClassName: styles.statusPaid };
}

export function ManageBooking({
  token,
  booking,
  isNew,
}: {
  token: string;
  booking: Booking;
  isNew: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [names, setNames] = useState(booking.attendees.map((a) => a.name));
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const status = statusDisplay(booking.paymentStatus, booking.cancelled, booking.priced);
  const showPayOnline = booking.paymentStatus === "UNPAID" && booking.priced && !booking.cancelled;

  async function toggleEditing() {
    if (editing) {
      setBusy(true);
      await fetch(`/api/bookings/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attendees: booking.attendees.map((a, i) => ({ id: a.id, name: names[i] })),
        }),
      });
      setBusy(false);
      router.refresh();
    }
    setEditing(!editing);
  }

  async function payOnline() {
    setBusy(true);
    await fetch(`/api/bookings/${token}/pay`, { method: "POST" });
    setBusy(false);
    router.refresh();
  }

  async function cancelBooking() {
    setBusy(true);
    await fetch(`/api/bookings/${token}/cancel`, { method: "POST" });
    setBusy(false);
    setConfirmingCancel(false);
    router.refresh();
  }

  function copyLink() {
    navigator.clipboard.writeText(window.location.origin + `/b/${token}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Card className={styles.card}>
      {isNew && (
        <div className={styles.newBanner}>
          <div className={styles.newBannerHead}>
            <div className={styles.newBannerCheck}>✓</div>
            <div className={styles.newBannerTitle}>You&apos;re in</div>
          </div>
          <div className={styles.newBannerDesc}>
            Save this page&apos;s link — it&apos;s the only way to edit or cancel your booking yourself.
          </div>
          <button onClick={copyLink} className={styles.copyLinkBtn}>
            {copied ? "Copied!" : "Copy this link"}
          </button>
        </div>
      )}

      <div className={styles.header}>
        <div className={styles.headerLabel}>MANAGE BOOKING</div>
        <div className={styles.headerTitle}>{booking.eventTitle}</div>
      </div>

      <div className={styles.body}>
        <div className={styles.dateBox}>
          <div className={styles.dateText}>
            {booking.fullDate} · {booking.time}
          </div>
        </div>

        <div className={styles.attendeesHeader}>
          <div className={styles.attendeesLabel}>ATTENDEES</div>
          {booking.attendees.length > 0 && !booking.cancelled && (
            <button onClick={toggleEditing} disabled={busy} className={styles.editToggleBtn}>
              {editing ? "Done" : "Edit"}
            </button>
          )}
        </div>
        <div className={styles.attendeesList}>
          <div className={styles.primaryRow}>
            <Dot color="var(--accent)" />
            <div className={styles.primaryName}>{booking.primaryName}</div>
            <div className={styles.primaryTag}>PRIMARY</div>
          </div>
          {booking.attendees.map((a, i) => (
            <div key={a.id} className={styles.attendeeRow}>
              <input
                value={names[i]}
                onChange={(e) => {
                  const arr = names.slice();
                  arr[i] = e.target.value;
                  setNames(arr);
                }}
                disabled={!editing}
                className={styles.attendeeInput}
              />
            </div>
          ))}
        </div>

        <div className={[styles.statusRow, status.rowClassName].join(" ")}>
          <div className={styles.statusLabel}>{status.label}</div>
          {showPayOnline && (
            <Button size="sm" disabled={busy} onClick={payOnline}>
              Pay online
            </Button>
          )}
        </div>

        {!booking.cancelled ? (
          confirmingCancel ? (
            <div className={styles.cancelPair}>
              <Button variant="danger" disabled={busy} className={styles.cancelPairBtn} onClick={cancelBooking}>
                {busy ? "Cancelling…" : "Yes, cancel it"}
              </Button>
              <Button
                variant="flat"
                disabled={busy}
                className={styles.cancelPairBtn}
                onClick={() => setConfirmingCancel(false)}
              >
                Keep booking
              </Button>
            </div>
          ) : (
            <Button
              variant="dangerOutline"
              fullWidth
              className={styles.cancelBookingBtn}
              onClick={() => setConfirmingCancel(true)}
            >
              Cancel booking
            </Button>
          )
        ) : (
          <div className={styles.cancelledNote}>This booking has been cancelled. Your slot has been released.</div>
        )}
        <ButtonLink href="/" variant="flat" fullWidth>
          Back to calendar
        </ButtonLink>
      </div>
    </Card>
  );
}
