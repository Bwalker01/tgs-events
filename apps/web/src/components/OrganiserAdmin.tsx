"use client";

import { useEffect, useState } from "react";
import { WEEKDAYS } from "@tgs/shared";
import { Card, Button, TextInput, Select, Tag, EmptyState, SegmentedControl } from "@/components/ui";
import styles from "./OrganiserAdmin.module.css";

type EventType = "RECURRING" | "SPECIAL";

type EventRow = {
  id: string;
  type: EventType;
  title: string;
  dayOfWeek: number | null;
  date: string | null;
  dayLabel: string;
  time: string;
  capacity: number | null;
  price: number | null;
  portalLink: string | null;
};

type SignupRow = {
  id: string;
  name: string;
  phone: string;
  partySize: number;
  paymentStatus: "UNPAID" | "PAID_ONLINE" | "PAID_IN_STORE";
  cancelled: boolean;
};

const emptyForm = {
  type: "SPECIAL" as EventType,
  title: "",
  dayOfWeek: 0,
  date: "",
  time: "",
  capacity: "",
  price: "",
  portalLink: "",
};

const TAB_OPTIONS = [
  { value: "events" as const, label: "Events" },
  { value: "signups" as const, label: "Signups" },
];

const TYPE_OPTIONS = [
  { value: "RECURRING" as const, label: "Recurring" },
  { value: "SPECIAL" as const, label: "Special" },
];

export function OrganiserAdmin({
  token,
  gameName,
  events: initialEvents,
}: {
  token: string;
  gameName: string;
  events: EventRow[];
}) {
  const [tab, setTab] = useState<"events" | "signups">("events");
  const [events, setEvents] = useState(initialEvents);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const specialEvents = events.filter((e) => e.type === "SPECIAL" && e.capacity !== null);
  const [signupsEventId, setSignupsEventId] = useState(specialEvents[0]?.id ?? "");
  const [signupRows, setSignupRows] = useState<SignupRow[]>([]);
  const [signupsLoading, setSignupsLoading] = useState(false);

  useEffect(() => {
    if (tab !== "signups" || !signupsEventId) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for a fetch triggered by this same effect's dependency change
    setSignupsLoading(true);
    fetch(`/api/organise/${token}/signups?eventId=${signupsEventId}`)
      .then((r) => r.json())
      .then((rows) => {
        if (!cancelled) setSignupRows(rows);
      })
      .finally(() => {
        if (!cancelled) setSignupsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tab, signupsEventId, token]);

  function openNewEventForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setEditorOpen(true);
    setError(null);
  }

  function openEditEventForm(ev: EventRow) {
    setEditingId(ev.id);
    setForm({
      type: ev.type,
      title: ev.title,
      dayOfWeek: ev.dayOfWeek ?? 0,
      date: ev.date ?? "",
      time: ev.time,
      capacity: ev.capacity != null ? String(ev.capacity) : "",
      price: ev.price != null ? String(ev.price) : "",
      portalLink: ev.portalLink ?? "",
    });
    setEditorOpen(true);
    setError(null);
  }

  async function saveEvent() {
    if (!form.title.trim() || !form.time.trim()) return;
    setSaving(true);
    setError(null);
    const body =
      form.type === "RECURRING"
        ? { type: "RECURRING", title: form.title, dayOfWeek: form.dayOfWeek, time: form.time }
        : {
            type: "SPECIAL",
            title: form.title,
            date: form.date,
            time: form.time,
            capacity: form.capacity,
            price: form.price,
            portalLink: form.portalLink,
          };

    const url = editingId
      ? `/api/organise/${token}/events/${editingId}`
      : `/api/organise/${token}/events`;
    const res = await fetch(url, {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not save event");
      return;
    }

    const rowBase: EventRow = {
      id: editingId ?? (await res.json().catch(() => ({ id: undefined })))?.id ?? `tmp-${Date.now()}`,
      type: form.type,
      title: form.title.trim(),
      dayOfWeek: form.type === "RECURRING" ? form.dayOfWeek : null,
      date: form.type === "SPECIAL" ? form.date : null,
      dayLabel: form.type === "RECURRING" ? WEEKDAYS[form.dayOfWeek] : form.date,
      time: form.time.trim(),
      capacity: form.type === "SPECIAL" && form.capacity ? Number(form.capacity) : null,
      price: form.type === "SPECIAL" && form.price ? Number(form.price) : null,
      portalLink: form.type === "SPECIAL" ? form.portalLink.trim() || null : null,
    };

    setEvents((prev) => {
      if (editingId) return prev.map((e) => (e.id === editingId ? rowBase : e));
      return [...prev, rowBase];
    });
    setEditorOpen(false);
  }

  async function deleteEvent() {
    setDeleting(true);
    setError(null);
    const url = `/api/organise/${token}/events/${editingId}`
    const res = await fetch(url, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" }
    })
    setDeleting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not delete event");
      return;
    }
    setEvents((prev) => {
      return prev.filter((e) => (e.id !== editingId));
    });
    setEditorOpen(false);
  }

  async function markPaid(signupId: string) {
    await fetch(`/api/organise/${token}/signups/${signupId}/mark-paid`, { method: "POST" });
    setSignupRows((rows) =>
      rows.map((r) => (r.id === signupId ? { ...r, paymentStatus: "PAID_IN_STORE" } : r))
    );
  }

  async function cancelSignup(signupId: string) {
    await fetch(`/api/organise/${token}/signups/${signupId}/cancel`, { method: "POST" });
    setSignupRows((rows) => rows.filter((r) => r.id !== signupId));
  }

  const signupsEvent = specialEvents.find((e) => e.id === signupsEventId);

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <div className={styles.pageTitle}>Organiser admin</div>
          <div className={styles.pageSubtitle}>{gameName}</div>
        </div>
        <SegmentedControl options={TAB_OPTIONS} value={tab} onChange={setTab} size="md" />
      </div>

      {tab === "events" && (
        <>
          <div className={styles.actionsRow}>
            <Button size="md" onClick={openNewEventForm}>
              + New event
            </Button>
          </div>

          {editorOpen && (
            <div className={styles.editor}>
              <div className={styles.editorToggle}>
                <SegmentedControl
                  options={TYPE_OPTIONS}
                  value={form.type}
                  onChange={(t) => setForm({ ...form, type: t })}
                  size="sm"
                  disabled={!!editingId}
                />
              </div>

              <div className={styles.editorGrid}>
                <TextInput
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Event title"
                  className={styles.spanFull}
                />
                {form.type === "SPECIAL" ? (
                  <TextInput
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                ) : (
                  <Select
                    value={form.dayOfWeek}
                    onChange={(e) => setForm({ ...form, dayOfWeek: Number(e.target.value) })}
                  >
                    {WEEKDAYS.map((d, i) => (
                      <option key={d} value={i}>
                        {d}
                      </option>
                    ))}
                  </Select>
                )}
                <TextInput
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  placeholder="Time e.g. 6:30 PM"
                />
                {form.type === "SPECIAL" && (
                  <>
                    <TextInput
                      value={form.capacity}
                      onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                      placeholder="Capacity"
                    />
                    <TextInput
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="Price £ (blank = free)"
                    />
                    <TextInput
                      value={form.portalLink}
                      onChange={(e) => setForm({ ...form, portalLink: e.target.value })}
                      placeholder="Official portal link (optional)"
                      className={styles.spanFull}
                    />
                  </>
                )}
              </div>
              {error && <div className={styles.editorError}>{error}</div>}
              <div className={styles.editorActionSections}>
                <div className={styles.editorActions}>
                  <Button size="md" onClick={saveEvent} disabled={saving || !form.title.trim() || !form.time.trim() || deleting}>
                    {saving ? "Saving…" : "Save event"}
                  </Button>
                  <Button size="md" variant="ghost" onClick={() => setEditorOpen(false)}>
                    Cancel
                  </Button>
                </div>
                { editingId &&
                <Button variant="danger" size="md" onClick={deleteEvent} disabled={saving || deleting}>
                    {deleting ? "Deleting..." : "Delete"}
                </Button>
                }
              </div>
            </div>
          )}

          <Card flat>
            {events.map((ev) => (
              <div key={ev.id} className={styles.eventRow}>
                <Tag className={styles.eventTypeTag} tone={ev.type === "RECURRING" ? "info" : "warning"} mono>
                  {ev.type}
                </Tag>
                <div className={styles.eventInfo}>
                  <div className={styles.eventTitle}>{ev.title}</div>
                  <div className={styles.eventMeta}>
                    {ev.dayLabel} {ev.time}
                    {ev.capacity ? ` · cap ${ev.capacity}` : ""}
                  </div>
                </div>
                <Button size="sm" variant="flat" onClick={() => openEditEventForm(ev)}>
                  Edit
                </Button>
              </div>
            ))}
            {events.length === 0 && <EmptyState>No limited events yet for {gameName}.</EmptyState>}
          </Card>
        </>
      )}

      {tab === "signups" && (
        <>
          <Select
            value={signupsEventId}
            onChange={(e) => setSignupsEventId(e.target.value)}
            fullWidth={false}
            className={styles.signupsSelect}
          >
            {specialEvents.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </Select>
          {specialEvents.length === 0 ? (
            <EmptyState>No limited events yet — create one in the Events tab to take signups.</EmptyState>
          ) : (
            <>
              <div className={styles.signupsHeader}>
                <div className={styles.signupsHeaderTitle}>{signupsEvent?.title}</div>
                {signupsEvent?.capacity != null && (
                  <div className={styles.signupsHeaderCount}>
                    {Math.max(
                      0,
                      signupsEvent.capacity -
                        signupRows.filter((r) => !r.cancelled).reduce((sum, r) => sum + r.partySize, 0)
                    )}{" "}
                    / {signupsEvent.capacity} spots left
                  </div>
                )}
              </div>
              <Card flat>
                <div className={styles.signupsGridHeader}>
                  <div>NAME</div>
                  <div>CONTACT</div>
                  <div>PARTY</div>
                  <div>STATUS</div>
                  <div>ACTIONS</div>
                </div>
                {signupsLoading && <EmptyState>Loading…</EmptyState>}
                {!signupsLoading &&
                  signupRows.map((r) => {
                    const priced = signupsEvent?.price != null;
                    const statusLabel = !priced
                      ? "Confirmed"
                      : r.paymentStatus === "UNPAID"
                        ? "Unpaid"
                        : r.paymentStatus === "PAID_ONLINE"
                          ? "Paid online"
                          : "Paid in store";
                    const statusTone = !priced || r.paymentStatus !== "UNPAID" ? "success" : "warning";
                    return (
                      <div key={r.id} className={styles.signupsRow}>
                        <div className={styles.signupName}>{r.name}</div>
                        <div className={styles.signupMeta}>{r.phone}</div>
                        <div className={styles.signupMeta}>{r.partySize}</div>
                        <div>
                          <Tag tone={statusTone}>{statusLabel}</Tag>
                        </div>
                        <div className={styles.signupActions}>
                          {priced && r.paymentStatus === "UNPAID" && (
                            <Button size="sm" variant="success" onClick={() => markPaid(r.id)}>
                              Mark paid
                            </Button>
                          )}
                          <Button size="sm" variant="danger" onClick={() => cancelSignup(r.id)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                {!signupsLoading && signupRows.length === 0 && (
                  <EmptyState>No signups for this event yet.</EmptyState>
                )}
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}
