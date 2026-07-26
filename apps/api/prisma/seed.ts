import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { nanoid } from "nanoid";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const GAMES = [
  { name: "Warhammer 40,000 & AoS", hue: 250, defaultDay: 2, defaultTime: "6:30 PM", contacts: "2 organisers" },
  { name: "Magic: The Gathering", hue: 300, defaultDay: 3, defaultTime: "6:00 PM", contacts: "2 organisers" },
  { name: "Pokémon TCG", hue: 90, defaultDay: 5, defaultTime: "11:00 AM", contacts: "2 organisers" },
  { name: "Star Wars: Unlimited", hue: 200, defaultDay: 4, defaultTime: "6:30 PM", contacts: "2 organisers" },
  { name: "Dungeons & Dragons", hue: 25, defaultDay: 1, defaultTime: "6:00 PM", contacts: "2 organisers" },
  { name: "Board Games Open Table", hue: 150, defaultDay: 6, defaultTime: "1:00 PM", contacts: "2 organisers" },
];

// day: 0=Mon..6=Sun, matching this seed week (Mon 13 Jul - Sun 19 Jul 2026)
function nextDateForDay(day: number): Date {
  const monday = new Date("2026-07-13T00:00:00Z");
  monday.setUTCDate(monday.getUTCDate() + day);
  return monday;
}

async function main() {
  console.log("Seeding games + recurring events...");
  const gameByName: Record<string, string> = {};
  for (const g of GAMES) {
    const game = await prisma.game.create({
      data: { name: g.name, hue: g.hue, contacts: g.contacts, organiserToken: `org_${nanoid(12)}` },
    });
    gameByName[g.name] = game.id;
    await prisma.event.create({
      data: {
        gameId: game.id,
        type: "RECURRING",
        title: `${g.name} — Weekly`,
        dayOfWeek: g.defaultDay,
        time: g.defaultTime,
      },
    });
  }

  console.log("Seeding special events...");
  const specials = [
    { game: "Magic: The Gathering", title: "MTG Prerelease Weekend", day: 4, time: "10:00 AM", capacity: 24, price: 15, portalLink: "https://wizards.com/prerelease" },
    { game: "Pokémon TCG", title: "Regional Tune-Up Day", day: 5, time: "12:00 PM", capacity: 20, price: null, portalLink: null },
    { game: "Star Wars: Unlimited", title: "Twin Suns Store Championship", day: 4, time: "4:00 PM", capacity: 6, price: 8, portalLink: "https://starwarsunlimited.com/events" },
    { game: "Dungeons & Dragons", title: "Curse of Strahd One-Shot", day: 3, time: "6:30 PM", capacity: 6, price: null, portalLink: null },
  ];
  const eventIdByTitle: Record<string, string> = {};
  for (const s of specials) {
    const ev = await prisma.event.create({
      data: {
        gameId: gameByName[s.game],
        type: "SPECIAL",
        title: s.title,
        date: nextDateForDay(s.day),
        time: s.time,
        capacity: s.capacity,
        price: s.price,
        portalLink: s.portalLink,
      },
    });
    eventIdByTitle[s.title] = ev.id;
  }

  console.log("Seeding example signups...");
  const signupSeed: Record<string, { name: string; phone: string; attendees: number; status: "UNPAID" | "PAID_ONLINE" | "PAID_IN_STORE" }[]> = {
    "MTG Prerelease Weekend": [
      { name: "Jordan Cole", phone: "07700 900111", attendees: 2, status: "UNPAID" },
      { name: "Priya Nair", phone: "07700 900222", attendees: 1, status: "PAID_ONLINE" },
      { name: "Sam Okafor", phone: "07700 900333", attendees: 3, status: "PAID_IN_STORE" },
      { name: "Evie Marsh", phone: "07700 900444", attendees: 1, status: "PAID_ONLINE" },
    ],
    "Regional Tune-Up Day": [
      { name: "Tom Reilly", phone: "07700 900555", attendees: 1, status: "UNPAID" },
      { name: "Nadia Farouk", phone: "07700 900666", attendees: 2, status: "PAID_IN_STORE" },
    ],
    "Twin Suns Store Championship": [
      { name: "Chris Boateng", phone: "07700 900777", attendees: 1, status: "PAID_ONLINE" },
      { name: "Lena Petrova", phone: "07700 900888", attendees: 1, status: "PAID_ONLINE" },
      { name: "Marcus Webb", phone: "07700 900999", attendees: 1, status: "PAID_ONLINE" },
      { name: "Aisha Rahman", phone: "07700 901000", attendees: 1, status: "PAID_ONLINE" },
      { name: "Dylan Frost", phone: "07700 901111", attendees: 1, status: "PAID_IN_STORE" },
      { name: "Grace Lindqvist", phone: "07700 901222", attendees: 1, status: "UNPAID" },
    ],
    "Curse of Strahd One-Shot": [
      { name: "Owen Blackwood", phone: "07700 901333", attendees: 2, status: "UNPAID" },
      { name: "Fatima Siddiqui", phone: "07700 901444", attendees: 1, status: "PAID_IN_STORE" },
    ],
  };

  for (const [title, rows] of Object.entries(signupSeed)) {
    const eventId = eventIdByTitle[title];
    for (const r of rows) {
      const signup = await prisma.signup.create({
        data: {
          eventId,
          primaryName: r.name,
          primaryPhone: r.phone,
          paymentStatus: r.status,
          manageToken: nanoid(16),
        },
      });
      if (r.attendees > 1) {
        await prisma.attendee.createMany({
          data: Array.from({ length: r.attendees - 1 }, (_, i) => ({
            signupId: signup.id,
            name: `Guest ${i + 1}`,
          })),
        });
      }
    }
  }

  console.log("Done. Organiser tokens:");
  const games = await prisma.game.findMany();
  for (const g of games) console.log(`  ${g.name}: /organise/${g.organiserToken}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
