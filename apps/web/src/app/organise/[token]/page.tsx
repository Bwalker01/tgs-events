import { apiGet, ApiError } from "@/lib/api";
import { OrganiserAdmin } from "@/components/OrganiserAdmin";
import { WEEKDAYS, formatFullDate } from "@tgs/shared";
import type { OrganiseGameDTO } from "@tgs/shared";
import { PageShell, CenteredMessage, Notice } from "@/components/ui";

export default async function OrganisePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  let game: OrganiseGameDTO;
  try {
    game = await apiGet<OrganiseGameDTO>(`/api/organise/${token}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      return (
        <CenteredMessage>
          <Notice title="Invalid or revoked organiser link">
            Check the link a shop staff member sent you, or ask them to resend it.
          </Notice>
        </CenteredMessage>
      );
    }
    throw e;
  }

  return (
    <PageShell>
      <OrganiserAdmin
        token={token}
        gameName={game.gameName}
        events={game.events.map((e) => ({
          id: e.id,
          type: e.type,
          title: e.title,
          dayOfWeek: e.dayOfWeek,
          date: e.date ? e.date.slice(0, 10) : null,
          dayLabel:
            e.type === "RECURRING" ? WEEKDAYS[e.dayOfWeek ?? 0] : e.date ? formatFullDate(new Date(e.date)) : "",
          time: e.time,
          capacity: e.capacity,
          price: e.price,
          portalLink: e.portalLink,
        }))}
      />
    </PageShell>
  );
}
