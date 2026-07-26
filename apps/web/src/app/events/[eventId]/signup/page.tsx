import { notFound } from "next/navigation";
import { apiGet, ApiError } from "@/lib/api";
import { dotColor, priceLabel, formatFullDate, spotsLeft as spotsLeftOf } from "@tgs/shared";
import type { EventDetailDTO } from "@tgs/shared";
import { SignupFlow } from "@/components/SignupFlow";
import { PageShell } from "@/components/ui";

export default async function EventSignupPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  let event: EventDetailDTO;
  try {
    event = await apiGet<EventDetailDTO>(`/api/events/${eventId}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }

  const cap = event.capacity ?? 0;

  return (
    <PageShell>
      <SignupFlow
        event={{
          id: event.id,
          gameName: event.gameName,
          dotColor: dotColor(event.gameHue),
          title: event.title,
          fullDate: formatFullDate(new Date(event.date)),
          time: event.time,
          filled: event.filled,
          capacity: cap,
          priceLabel: priceLabel(event.price),
          price: event.price,
          spotsLeft: spotsLeftOf(event.filled, cap),
        }}
      />
    </PageShell>
  );
}
