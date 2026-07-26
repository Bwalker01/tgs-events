import { Router } from "express";
import { prisma } from "../db";
import type { GameDTO } from "@tgs/shared";

export const gamesRouter = Router();

gamesRouter.get("/games", async (_req, res) => {
  const games = await prisma.game.findMany({ orderBy: { name: "asc" } });
  const body: GameDTO[] = games.map((g) => ({ id: g.id, name: g.name, hue: g.hue }));
  res.json(body);
});
