import { Router } from "express";
import { prisma } from "../db";
import { getGameByToken, getOwnedEvent, getOwnedSignup } from "../organiser";
import type { OrganiseGameDTO, SignupRowDTO } from "@tgs/shared";

export const organiseRouter = Router();

organiseRouter.get("/:token", async (req, res) => {
  const game = await getGameByToken(req.params.token);
  if (!game) {
    res.status(404).json({ error: "Invalid organiser link" });
    return;
  }

  const events = await prisma.event.findMany({
    where: { gameId: game.id },
    orderBy: [{ type: "asc" }, { createdAt: "asc" }],
  });

  const body: OrganiseGameDTO = {
    gameName: game.name,
    events: events.map((e) => ({
      id: e.id,
      type: e.type,
      title: e.title,
      dayOfWeek: e.dayOfWeek,
      date: e.date ? e.date.toISOString() : null,
      time: e.time,
      capacity: e.capacity,
      price: e.price,
      portalLink: e.portalLink,
    })),
  };
  res.json(body);
});

organiseRouter.post("/:token/events", async (req, res) => {
  const game = await getGameByToken(req.params.token);
  if (!game) {
    res.status(404).json({ error: "Invalid organiser link" });
    return;
  }

  const { type, title, dayOfWeek, date, time, capacity, price, portalLink } = req.body ?? {};

  if (
    (type !== "RECURRING" && type !== "SPECIAL") ||
    typeof title !== "string" ||
    !title.trim() ||
    typeof time !== "string" ||
    !time.trim()
  ) {
    res.status(400).json({ error: "Missing or invalid fields" });
    return;
  }

  if (type === "RECURRING") {
    if (typeof dayOfWeek !== "number" || dayOfWeek < 0 || dayOfWeek > 6) {
      res.status(400).json({ error: "Invalid day of week" });
      return;
    }
    const event = await prisma.event.create({
      data: { gameId: game.id, type: "RECURRING", title: title.trim(), dayOfWeek, time: time.trim() },
    });
    res.json({ id: event.id });
    return;
  }

  if (!date || Number.isNaN(Date.parse(date))) {
    res.status(400).json({ error: "Invalid date" });
    return;
  }
  const event = await prisma.event.create({
    data: {
      gameId: game.id,
      type: "SPECIAL",
      title: title.trim(),
      date: new Date(date),
      time: time.trim(),
      capacity: capacity != null && capacity !== "" ? Number(capacity) : null,
      price: price != null && price !== "" ? Number(price) : null,
      portalLink: portalLink?.trim() || null,
    },
  });
  res.json({ id: event.id });
});

organiseRouter.patch("/:token/events/:eventId", async (req, res) => {
  const owned = await getOwnedEvent(req.params.token, req.params.eventId);
  if (!owned) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const { title, dayOfWeek, date, time, capacity, price, portalLink } = req.body ?? {};

  if (typeof title !== "string" || !title.trim() || typeof time !== "string" || !time.trim()) {
    res.status(400).json({ error: "Missing or invalid fields" });
    return;
  }

  const isRecurring = owned.event.type === "RECURRING";
  await prisma.event.update({
    where: { id: req.params.eventId },
    data: {
      title: title.trim(),
      time: time.trim(),
      ...(isRecurring
        ? { dayOfWeek: typeof dayOfWeek === "number" ? dayOfWeek : owned.event.dayOfWeek }
        : {
            date: date ? new Date(date) : owned.event.date,
            capacity: capacity != null && capacity !== "" ? Number(capacity) : null,
            price: price != null && price !== "" ? Number(price) : null,
            portalLink: portalLink?.trim() || null,
          }),
    },
  });

  res.json({ ok: true });
});

organiseRouter.delete("/:token/events/:eventId", async (req, res) => {
  const owned = await getOwnedEvent(req.params.token, req.params.eventId);
  if (!owned) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  await prisma.signup.deleteMany({
    where: { eventId: req.params.eventId },
  });

  await prisma.event.delete({
    where: { id: req.params.eventId },
  });

  res.json({ ok: true });
});

organiseRouter.get("/:token/signups", async (req, res) => {
  const eventId = typeof req.query.eventId === "string" ? req.query.eventId : undefined;
  if (!eventId) {
    res.status(400).json({ error: "eventId is required" });
    return;
  }

  const owned = await getOwnedEvent(req.params.token, eventId);
  if (!owned) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const signups = await prisma.signup.findMany({
    where: { eventId, cancelled: false },
    include: { attendees: true },
    orderBy: { createdAt: "asc" },
  });

  const body: SignupRowDTO[] = signups.map((s) => ({
    id: s.id,
    name: s.primaryName,
    phone: s.primaryPhone,
    partySize: 1 + s.attendees.length,
    paymentStatus: s.paymentStatus,
    cancelled: s.cancelled,
  }));
  res.json(body);
});

organiseRouter.post("/:token/signups/:signupId/mark-paid", async (req, res) => {
  const owned = await getOwnedSignup(req.params.token, req.params.signupId);
  if (!owned) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  await prisma.signup.update({ where: { id: req.params.signupId }, data: { paymentStatus: "PAID_IN_STORE" } });
  res.json({ ok: true });
});

organiseRouter.post("/:token/signups/:signupId/cancel", async (req, res) => {
  const owned = await getOwnedSignup(req.params.token, req.params.signupId);
  if (!owned) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  await prisma.signup.update({ where: { id: req.params.signupId }, data: { cancelled: true } });
  res.json({ ok: true });
});
