import { apiGet } from "@/lib/api";
import { startOfWeek } from "@tgs/shared";
import type { CalendarResponseDTO } from "@tgs/shared";
import { PageShell } from "@/components/ui";
import { Hero } from "@/components/Hero";
import { Calendar } from "@/components/calendar/Calendar";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; game?: string }>;
}) {
  const params = await searchParams;
  const weekStart = params.week ? startOfWeek(new Date(params.week)) : startOfWeek(new Date());
  const filterGame = params.game ?? "all";

  const { games, recurring, special } = await apiGet<CalendarResponseDTO>(
    `/api/calendar?week=${weekStart.toISOString().slice(0, 10)}`
  );

  return (
    <>
      <Hero
        eyebrow="EVENTS & BOOKINGS"
        title="What's on at TGS this week"
        subtitle="Weekly game nights are open seating — walk in any time. Special events need a quick sign-up below."
      />
      <PageShell>
        <Calendar games={games} recurring={recurring} special={special} weekStart={weekStart} filterGame={filterGame} />
      </PageShell>
    </>
  );
}
