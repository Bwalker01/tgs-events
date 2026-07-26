import { notFound } from "next/navigation";
import { apiGet, ApiError } from "@/lib/api";
import { formatFullDate } from "@tgs/shared";
import type { BookingDTO } from "@tgs/shared";
import { ManageBooking } from "@/components/ManageBooking";
import { PageShell } from "@/components/ui";

export default async function ManageBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { token } = await params;
  const { new: isNew } = await searchParams;

  let signup: BookingDTO;
  try {
    signup = await apiGet<BookingDTO>(`/api/bookings/${token}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }

  return (
    <PageShell>
      <ManageBooking
        token={token}
        isNew={isNew === "1"}
        booking={{
          eventTitle: signup.eventTitle,
          fullDate: signup.date ? formatFullDate(new Date(signup.date)) : signup.time,
          time: signup.time,
          primaryName: signup.primaryName,
          attendees: signup.attendees,
          paymentStatus: signup.paymentStatus,
          priced: signup.price != null,
          cancelled: signup.cancelled,
        }}
      />
    </PageShell>
  );
}
