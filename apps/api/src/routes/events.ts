import { Router } from "express";
import { prisma } from "../db";
import { filledCount } from "../calendar";
import { newManageToken } from "../tokens";
import { createCheckout } from "../sumup";
import type { EventDetailDTO } from "@tgs/shared";

export const eventsRouter = Router();

eventsRouter.get("/:eventId", async (req, res) => {
  const event = await prisma.event.findUnique({
    where: { id: req.params.eventId },
    include: {
      game: true,
      signups: { where: { cancelled: false }, include: { attendees: true } },
    },
  });

  if (!event || event.type !== "SPECIAL" || !event.date) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  const body: EventDetailDTO = {
    id: event.id,
    gameName: event.game.name,
    gameHue: event.game.hue,
    title: event.title,
    date: event.date.toISOString(),
    time: event.time,
    capacity: event.capacity,
    price: event.price,
    filled: filledCount(event.signups),
  };
  res.json(body);
});

eventsRouter.post("/:eventId/signups", async (req, res) => {
  const { primaryName, primaryPhone, primaryPlayerId, attendeeNames, paymentChoice } = req.body as {
    primaryName?: string;
    primaryPhone?: string;
    primaryPlayerId?: string;
    attendeeNames?: string[];
    paymentChoice?: "now" | "store";
  };

  if (!primaryName?.trim() || !primaryPhone?.trim()) {
    res.status(400).json({ error: "Name and contact number are required" });
    return;
  }
  const attendees = (attendeeNames ?? []).map((n) => n.trim()).filter(Boolean);
  if (attendees.length > 3) {
    res.status(400).json({ error: "Maximum 4 attendees per signup" });
    return;
  }

  const event = await prisma.event.findUnique({
    where: { id: req.params.eventId },
    include: { signups: { where: { cancelled: false }, include: { attendees: true } } },
  });
  if (!event || event.type !== "SPECIAL") {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  const partySize = 1 + attendees.length;
  const filled = filledCount(event.signups);
  if (event.capacity != null && filled + partySize > event.capacity) {
    res.status(409).json({ error: "Not enough spots left for this party size" });
    return;
  }

  const wantsPayNow = paymentChoice === "now" && event.price != null;
  const manageToken = newManageToken();

  const signup = await prisma.signup.create({
    data: {
      eventId: event.id,
      primaryName: primaryName.trim(),
      primaryPhone: primaryPhone.trim(),
      primaryPlayerId: primaryPlayerId?.trim() || null,
      manageToken,
      paymentStatus: "UNPAID",
      attendees: { create: attendees.map((name) => ({ name })) },
    },
  });

  if (!wantsPayNow) {
    res.json({ manageToken: signup.manageToken, redirectUrl: `/b/${signup.manageToken}?new=1` });
    return;
  }

  const baseUrl = process.env.FRONTEND_URL ?? "http://localhost:3000";
  const { redirectUrl } = await createCheckout({
    manageToken: signup.manageToken,
    amountGbp: event.price! * partySize,
    description: event.title,
    baseUrl,
  });
  res.json({ manageToken: signup.manageToken, redirectUrl });
});
