import { Router } from "express";
import { prisma } from "../db";
import type { BookingDTO } from "@tgs/shared";

export const bookingsRouter = Router();

bookingsRouter.get("/:token", async (req, res) => {
  const signup = await prisma.signup.findUnique({
    where: { manageToken: req.params.token },
    include: { event: true, attendees: true },
  });
  if (!signup) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const body: BookingDTO = {
    eventTitle: signup.event.title,
    date: signup.event.date ? signup.event.date.toISOString() : null,
    time: signup.event.time,
    primaryName: signup.primaryName,
    attendees: signup.attendees.map((a) => ({ id: a.id, name: a.name })),
    paymentStatus: signup.paymentStatus,
    price: signup.event.price,
    cancelled: signup.cancelled,
  };
  res.json(body);
});

bookingsRouter.patch("/:token", async (req, res) => {
  if (!Array.isArray(req.body?.attendees)) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const signup = await prisma.signup.findUnique({
    where: { manageToken: req.params.token },
    include: { attendees: true },
  });
  if (!signup || signup.cancelled) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const validIds = new Set(signup.attendees.map((a) => a.id));
  const attendees = (req.body.attendees as { id: string; name: string }[]).filter((a) =>
    validIds.has(a.id)
  );
  await prisma.$transaction(
    attendees.map((a) =>
      prisma.attendee.update({
        where: { id: a.id },
        data: { name: a.name.trim() },
      })
    )
  );

  res.json({ ok: true });
});

bookingsRouter.post("/:token/cancel", async (req, res) => {
  const signup = await prisma.signup.findUnique({ where: { manageToken: req.params.token } });
  if (!signup) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  await prisma.signup.update({ where: { id: signup.id }, data: { cancelled: true } });
  res.json({ ok: true });
});

// Marks a booking paid-online. In the mock checkout flow this is called directly
// by the client after "completing" the simulated payment. In a real SumUp
// integration this logic belongs in the webhook handler (/api/webhooks/sumup)
// after verifying the event signature — never trust an unauthenticated client call.
bookingsRouter.post("/:token/pay", async (req, res) => {
  const signup = await prisma.signup.findUnique({ where: { manageToken: req.params.token } });
  if (!signup || signup.cancelled) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  await prisma.signup.update({ where: { id: signup.id }, data: { paymentStatus: "PAID_ONLINE" } });
  res.json({ ok: true });
});
