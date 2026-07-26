export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function dotColor(hue: number) {
  return `oklch(0.70 0.16 ${hue})`;
}

export function priceLabel(price: number | null) {
  return price == null ? "Free" : `£${price}`;
}

export function spotsLeft(filled: number, capacity: number) {
  return Math.max(0, capacity - filled);
}

export function barColor(filled: number, capacity: number) {
  const pct = capacity > 0 ? filled / capacity : 0;
  if (pct >= 1) return "oklch(0.64 0.19 25)";
  if (pct >= 0.8) return "oklch(0.8 0.14 85)";
  return "oklch(0.68 0.15 250)";
}

export function statusLabel(status: "UNPAID" | "PAID_ONLINE" | "PAID_IN_STORE") {
  if (status === "UNPAID") return "Unpaid";
  if (status === "PAID_ONLINE") return "Paid online";
  return "Paid in store";
}

export function statusColors(status: "UNPAID" | "PAID_ONLINE" | "PAID_IN_STORE") {
  if (status === "UNPAID") {
    return { bg: "oklch(0.3 0.05 85)", text: "oklch(0.85 0.13 85)" };
  }
  return { bg: "oklch(0.26 0.05 150)", text: "oklch(0.85 0.13 150)" };
}

export function formatFullDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// Monday of the ISO week containing `date`.
export function startOfWeek(date: Date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay(); // 0=Sun..6=Sat
  const diff = (day === 0 ? -6 : 1) - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

export function addDays(date: Date, n: number) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + n);
  return d;
}

export function isSameUtcDate(a: Date, b: Date) {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}
