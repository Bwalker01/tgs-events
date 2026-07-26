import { prisma } from "./db";
import { addDays } from "@tgs/shared";

export async function getWeekData(weekStart: Date) {
  const weekEnd = addDays(weekStart, 7);

  const [games, recurringEvents, specialEvents] = await Promise.all([
    prisma.game.findMany({ orderBy: { name: "asc" } }),
    prisma.event.findMany({
      where: { type: "RECURRING" },
      include: { game: true },
    }),
    prisma.event.findMany({
      where: { type: "SPECIAL", date: { gte: weekStart, lt: weekEnd } },
      include: {
        game: true,
        signups: { where: { cancelled: false }, include: { attendees: true } },
      },
      orderBy: { date: "asc" },
    }),
  ]);

  return { games, recurringEvents, specialEvents };
}

export function filledCount(signups: { attendees: { id: string }[] }[]) {
  return signups.reduce((sum, s) => sum + 1 + s.attendees.length, 0);
}
