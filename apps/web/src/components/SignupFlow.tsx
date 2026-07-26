"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Card, TextInput, Button, IconButton } from "@/components/ui";
import styles from "./SignupFlow.module.css";

type EventSummary = {
  id: string;
  gameName: string;
  dotColor: string;
  title: string;
  fullDate: string;
  time: string;
  filled: number;
  capacity: number;
  priceLabel: string;
  price: number | null;
  spotsLeft: number;
};

const STORAGE_KEY = "tgs_primary_contact";

export function SignupFlow({ event }: { event: EventSummary }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [primaryName, setPrimaryName] = useState("");
  const [primaryPhone, setPrimaryPhone] = useState("");
  const [primaryPlayerId, setPrimaryPlayerId] = useState("");
  const [attendees, setAttendees] = useState<string[]>([]);
  const [paymentChoice, setPaymentChoice] = useState<"now" | "store" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // localStorage isn't available during SSR, so this has to run post-mount —
    // reading it during render would mismatch the server-rendered empty inputs.
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { name?: string; phone?: string; playerId?: string };
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of form defaults from local storage, not a render-loop concern
      setPrimaryName((cur) => saved.name || cur);
      setPrimaryPhone((cur) => saved.phone || cur);
      setPrimaryPlayerId((cur) => saved.playerId || cur);
    } catch {
      // ignore malformed local storage
    }
  }, []);

  const totalAttendees = 1 + attendees.length;
  const stepLabels = ["EVENT", "DETAILS", "PAYMENT"];

  async function confirmSignup() {
    if (!paymentChoice) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/events/${event.id}/signups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          primaryName,
          primaryPhone,
          primaryPlayerId,
          attendeeNames: attendees,
          paymentChoice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong — please try again.");
        setSubmitting(false);
        return;
      }
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ name: primaryName, phone: primaryPhone, playerId: primaryPlayerId })
        );
      } catch {
        // ignore storage failures
      }
      router.push(data.redirectUrl);
    } catch {
      setError("Couldn't reach the server — check your connection and try again.");
      setSubmitting(false);
    }
  }

  const spacesLeft = event.capacity - event.filled;
  const percSpacesLeft = (spacesLeft / event.capacity) || 0;

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <button onClick={() => (step === 1 ? router.push("/") : setStep(step - 1))} className={styles.backBtn}>
          ←
        </button>
        <div className={styles.headerTitle}>Sign up</div>
      </div>

      <div className={styles.steps}>
        {stepLabels.map((label, i) => {
          const n = i + 1;
          const done = n <= step;
          return (
            <div key={label} className={styles.step}>
              <div className={[styles.stepBar, done && styles.stepBarDone].filter(Boolean).join(" ")} />
              <div className={[styles.stepLabel, done && styles.stepLabelDone].filter(Boolean).join(" ")}>
                {label}
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.content}>
        {step === 1 && (
          <>
            <div className={styles.eventBox}>
              <div className={styles.eventGame} style={{ "--game-color": event.dotColor } as CSSProperties}>
                {event.gameName}
              </div>
              <div className={styles.eventTitle}>{event.title}</div>
              <div className={styles.eventMeta}>
                {event.fullDate} · {event.time}
              </div>
              <div className={styles.eventBottomRow}>
                <div className={styles.eventCap}>
                  <span className={
                    percSpacesLeft > 0.5 ?
                    styles.spacesHigh :
                    percSpacesLeft > 0.25 ?
                    styles.spacesMid :
                    styles.spacesLow
                  }>
                    {spacesLeft}
                  </span>
                  {` / ${event.capacity} spaces`}
                </div>
                <div className={styles.eventPrice}>{event.priceLabel}</div>
              </div>
            </div>
            <Button fullWidth onClick={() => setStep(2)}>
              Continue
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <div className={styles.sectionLabel}>Your details · auto-filled from this device</div>
            <div className={styles.fieldsCol}>
              <TextInput
                value={primaryName}
                onChange={(e) => setPrimaryName(e.target.value)}
                placeholder="Full name"
              />
              <TextInput
                value={primaryPhone}
                onChange={(e) => setPrimaryPhone(e.target.value)}
                placeholder="Contact number"
              />
              <TextInput
                value={primaryPlayerId}
                onChange={(e) => setPrimaryPlayerId(e.target.value)}
                placeholder="Player ID (optional)"
              />
            </div>

            <div className={styles.attendeesHeader}>
              <div className={styles.attendeesLabel}>Bringing others? · {totalAttendees}/4</div>
              <button
                onClick={() => totalAttendees < 4 && setAttendees((a) => [...a, ""])}
                disabled={totalAttendees >= 4}
                className={styles.addAttendeeBtn}
              >
                + Add attendee
              </button>
            </div>
            <div className={styles.attendeesList}>
              {attendees.map((name, i) => (
                <div key={i} className={styles.attendeeRow}>
                  <TextInput
                    value={name}
                    onChange={(e) => {
                      const arr = attendees.slice();
                      arr[i] = e.target.value;
                      setAttendees(arr);
                    }}
                    placeholder="Attendee name"
                    size="sm"
                    className={styles.attendeeInput}
                  />
                  <IconButton
                    tone="danger"
                    size="md"
                    onClick={() => setAttendees(attendees.filter((_, j) => j !== i))}
                  >
                    ×
                  </IconButton>
                </div>
              ))}
            </div>
            <Button fullWidth disabled={!primaryName.trim() || !primaryPhone.trim()} onClick={() => setStep(3)}>
              Continue
            </Button>
          </>
        )}

        {step === 3 && (
          <>
            <div className={styles.sectionLabel}>{event.priceLabel} · choose how to pay</div>
            <div className={styles.paymentOptions}>
              {event.price != null && (
                <div
                  onClick={() => setPaymentChoice("now")}
                  className={[styles.paymentOption, paymentChoice === "now" && styles.paymentOptionSelected]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div className={styles.paymentOptionTitle}>Pay now · card via SumUp</div>
                  <div className={styles.paymentOptionDesc}>Redirects to a secure hosted checkout</div>
                </div>
              )}
              <div
                onClick={() => setPaymentChoice("store")}
                className={[styles.paymentOption, paymentChoice === "store" && styles.paymentOptionSelected]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div className={styles.paymentOptionTitle}>
                  {event.price != null ? "Pay in store" : "Confirm free signup"}
                </div>
                <div className={styles.paymentOptionDesc}>
                  {event.price != null
                    ? "Settle up at the counter before the event"
                    : "No payment needed — see you there"}
                </div>
              </div>
            </div>
            {error && <div className={styles.error}>{error}</div>}
            <Button fullWidth disabled={!paymentChoice || submitting} onClick={confirmSignup}>
              {submitting
                ? "Please wait…"
                : paymentChoice === "now"
                  ? "Continue to SumUp checkout"
                  : "Confirm signup"}
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
