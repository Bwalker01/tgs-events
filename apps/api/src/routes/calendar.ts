import { Router } from "express";
import { getWeekData, filledCount } from "../calendar";
import { startOfWeek } from "@tgs/shared";
import type { CalendarResponseDTO } from "@tgs/shared";

export const calendarRouter = Router();

calendarRouter.get("/", async (req, res) => {
  const weekParam = typeof req.query.week === "string" ? req.query.week : undefined;
  const weekStart = weekParam ? startOfWeek(new Date(weekParam)) : startOfWeek(new Date());

  const { games, recurringEvents, specialEvents } = await getWeekData(weekStart);

  const body: CalendarResponseDTO = {
    games: games.map((g) => ({ id: g.id, name: g.name, hue: g.hue })),
    recurring: recurringEvents.map((e) => ({
      id: e.id,
      gameId: e.gameId,
      gameName: e.game.name,
      gameHue: e.game.hue,
      title: e.title,
      dayOfWeek: e.dayOfWeek ?? 0,
      time: e.time,
    })),
    special: specialEvents.map((e) => ({
      id: e.id,
      gameId: e.gameId,
      gameName: e.game.name,
      gameHue: e.game.hue,
      title: e.title,
      date: e.date!.toISOString(),
      time: e.time,
      capacity: e.capacity,
      price: e.price,
      portalLink: e.portalLink,
      filled: filledCount(e.signups),
    })),
  };

  res.json(body);
});
