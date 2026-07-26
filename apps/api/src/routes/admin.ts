import { NextFunction, Request, Response, Router } from "express";
import { prisma } from "../db";
import { newOrganiserToken } from "../tokens";
import { ADMIN_COOKIE, checkAdminPassword, createAdminSession, deleteAdminSession, isValidAdminSession } from "../adminAuth";
import type { AdminGameDTO } from "@tgs/shared";

const HUE_CYCLE = [250, 300, 90, 200, 25, 150];

async function requireAdminSession(req: Request, res: Response, next: NextFunction) {
  const authed = await isValidAdminSession(req.cookies?.[ADMIN_COOKIE]);
  if (!authed) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

export const adminRouter = Router();

adminRouter.post("/login", async (req, res) => {
  const password = req.body?.password;
  if (typeof password !== "string" || !checkAdminPassword(password)) {
    res.status(401).json({ error: "Incorrect password" });
    return;
  }

  const { id, expiresAt } = await createAdminSession();
  res.cookie(ADMIN_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  res.json({ ok: true });
});

adminRouter.post("/logout", async (req, res) => {
  await deleteAdminSession(req.cookies?.[ADMIN_COOKIE]);
  res.clearCookie(ADMIN_COOKIE, { path: "/" });
  res.json({ ok: true });
});

// Returns only a boolean — never any admin data. This is what the frontend's
// server-rendered /admin page calls before deciding whether to render the
// login form or fetch+render the dashboard.
adminRouter.get("/session", async (req, res) => {
  const authenticated = await isValidAdminSession(req.cookies?.[ADMIN_COOKIE]);
  res.json({ authenticated });
});

adminRouter.get("/games", requireAdminSession, async (_req, res) => {
  const games = await prisma.game.findMany({ orderBy: { name: "asc" } });

  const body: AdminGameDTO[] = games.map((g) => ({
    id: g.id,
    name: g.name,
    hue: g.hue,
    contacts: g.contacts,
    organiserToken: g.organiserToken,
  }));
  res.json(body);
});

// Recurring events are no longer set up here — a game starts with no
// schedule and organisers add one (or several) via the "+ New event"
// screen at /organise/<token>, the same flow used for special events.
adminRouter.post("/games", requireAdminSession, async (req, res) => {
  const { name, contacts } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    res.status(400).json({ error: "Missing or invalid fields" });
    return;
  }

  const gameCount = await prisma.game.count();
  const game = await prisma.game.create({
    data: {
      name: name.trim(),
      hue: HUE_CYCLE[gameCount % HUE_CYCLE.length],
      contacts: (contacts as string)?.trim() || "1 organiser",
      organiserToken: newOrganiserToken(),
    },
  });

  res.json({ id: game.id, organiserToken: game.organiserToken });
});

adminRouter.patch("/games/:gameId", requireAdminSession, async (req, res) => {
  const gameId = String(req.params.gameId);
  const { name, contacts } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    res.status(400).json({ error: "Missing or invalid fields" });
    return;
  }

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  await prisma.game.update({
    where: { id: gameId },
    data: {
      name: name.trim(),
      contacts: (contacts as string)?.trim() || "1 organiser",
    },
  });

  res.json({ ok: true });
});

// Invalidates the game's current organiser link — anyone still holding the
// old link loses access immediately, matching the design doc's "revoking
// access" flow (regenerate + redistribute the new one to remaining
// organisers).
adminRouter.post("/games/:gameId/regenerate-token", requireAdminSession, async (req, res) => {
  const gameId = String(req.params.gameId);

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const organiserToken = newOrganiserToken();
  await prisma.game.update({ where: { id: gameId }, data: { organiserToken } });

  res.json({ organiserToken });
});
