import { prisma } from "./db";

export async function getGameByToken(token: string) {
  return prisma.game.findUnique({ where: { organiserToken: token } });
}

// Confirms `eventId` belongs to the game owning `token`, and returns both.
export async function getOwnedEvent(token: string, eventId: string) {
  const game = await getGameByToken(token);
  if (!game) return null;
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event || event.gameId !== game.id) return null;
  return { game, event };
}

// Confirms `signupId` belongs to an event of the game owning `token`.
export async function getOwnedSignup(token: string, signupId: string) {
  const game = await getGameByToken(token);
  if (!game) return null;
  const signup = await prisma.signup.findUnique({
    where: { id: signupId },
    include: { event: true },
  });
  if (!signup || signup.event.gameId !== game.id) return null;
  return { game, signup };
}
