"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { dotColor } from "@tgs/shared";
import { Card, Button, IconButton, TextInput, Dot } from "@/components/ui";
import styles from "./AdminGames.module.css";

type Game = {
  id: string;
  name: string;
  hue: number;
  contacts: string;
  organiserToken: string;
};

export function AdminGames({ initialGames }: { initialGames: Game[] }) {
  const router = useRouter();
  const [games, setGames] = useState(initialGames);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [regenConfirmId, setRegenConfirmId] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [name, setName] = useState("");
  const [contacts, setContacts] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  function openNewGameForm() {
    setEditingId(null);
    setName("");
    setContacts("");
    setError(null);
    setFormOpen(true);
  }

  function openEditGameForm(g: Game) {
    setEditingId(g.id);
    setName(g.name);
    setContacts(g.contacts);
    setError(null);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setName("");
    setContacts("");
  }

  async function saveGame() {
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    const res = await fetch(editingId ? `/api/admin/games/${editingId}` : "/api/admin/games", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, contacts }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not save game");
      return;
    }

    if (editingId) {
      setGames(
        games
          .map((g) =>
            g.id === editingId ? { ...g, name: name.trim(), contacts: contacts.trim() || "1 organiser" } : g
          )
          .sort((a, b) => a.name.localeCompare(b.name))
      );
    } else {
      const { id, organiserToken } = await res.json();
      setGames(
        [
          ...games,
          {
            id,
            name: name.trim(),
            hue: [250, 300, 90, 200, 25, 150][games.length % 6],
            contacts: contacts.trim() || "1 organiser",
            organiserToken,
          },
        ].sort((a, b) => a.name.localeCompare(b.name))
      );
    }
    closeForm();
  }

  function copyLink(g: Game) {
    navigator.clipboard.writeText(`${window.location.origin}/organise/${g.organiserToken}`).catch(() => {});
    setCopiedId(g.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function regenerateToken(gameId: string) {
    setRegenerating(true);
    const res = await fetch(`/api/admin/games/${gameId}/regenerate-token`, { method: "POST" });
    setRegenerating(false);
    setRegenConfirmId(null);
    if (!res.ok) return;
    const { organiserToken } = await res.json();
    setGames(games.map((g) => (g.id === gameId ? { ...g, organiserToken } : g)));
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <div className={styles.pageTitle}>Shop-owner admin</div>
          <div className={styles.pageSubtitle}>Games &amp; organiser links</div>
        </div>
        <Button variant="flat" size="sm" onClick={logout}>
          Sign out
        </Button>
      </div>

      <Card flat>
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderTitle}>Games</div>
          <Button size="md" onClick={() => (formOpen ? closeForm() : openNewGameForm())}>
            + New game
          </Button>
        </div>

        {formOpen && (
          <div className={styles.form}>
            <TextInput
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Game name"
              className={styles.spanFull}
            />
            <TextInput
              value={contacts}
              onChange={(e) => setContacts(e.target.value)}
              placeholder="Organiser contacts (comma separated)"
              className={styles.spanFull}
            />
            {error && <div className={[styles.spanFull, styles.formError].join(" ")}>{error}</div>}
            <div className={[styles.spanFull, styles.formActions].join(" ")}>
              <Button onClick={saveGame} disabled={!name.trim() || saving} className={styles.saveBtn}>
                {saving
                  ? editingId
                    ? "Saving…"
                    : "Creating…"
                  : editingId
                    ? "Save changes"
                    : "Create game & generate organiser token"}
              </Button>
              <Button variant="ghost" onClick={closeForm}>
                Cancel
              </Button>
            </div>
            {!editingId && (
              <div className={[styles.spanFull, styles.formNote].join(" ")}>
                Recurring weekly slots are set up separately — after creating the game, use its
                organiser link to add a recurring event from the Events screen.
              </div>
            )}
          </div>
        )}

        {games.map((g) => (
          <div key={g.id} className={styles.row}>
            <IconButton tone="accent" onClick={() => openEditGameForm(g)} title="Edit game" aria-label="Edit game">
              ✎
            </IconButton>
            <Dot color={dotColor(g.hue)} size="lg" />
            <div className={styles.rowInfo}>
              <div className={styles.rowName}>{g.name}</div>
              <div className={styles.rowContacts}>{g.contacts}</div>
            </div>

            {regenConfirmId === g.id ? (
              <>
                <IconButton
                  tone="warning"
                  onClick={() => regenerateToken(g.id)}
                  disabled={regenerating}
                  title="Confirm: generate a new link and invalidate the old one"
                  aria-label="Confirm regenerate link"
                >
                  ✓
                </IconButton>
                <IconButton
                  tone="neutral"
                  onClick={() => setRegenConfirmId(null)}
                  disabled={regenerating}
                  title="Cancel"
                  aria-label="Cancel regenerate link"
                >
                  ×
                </IconButton>
              </>
            ) : (
              <IconButton
                tone="warning"
                onClick={() => setRegenConfirmId(g.id)}
                title="Regenerate organiser link (invalidates the old one)"
                aria-label="Regenerate organiser link"
              >
                ↻
              </IconButton>
            )}

            <div className={styles.linkBox}>/organise/{g.organiserToken.slice(0, 8)}···</div>
            <IconButton
              tone={copiedId === g.id ? "success" : "neutral"}
              onClick={() => copyLink(g)}
              title="Copy organiser link"
              aria-label="Copy organiser link"
            >
              {copiedId === g.id ? "✓" : "⧉"}
            </IconButton>
          </div>
        ))}
      </Card>
    </div>
  );
}
