import { EmptyState } from "@/components/ui";
import { EventCard } from "./EventCard";
import styles from "./DayColumn.module.css";

type RecurringCard = { id: string; gameName: string; dotColor: string; title: string; time: string };
type SpecialCard = {
  id: string;
  gameName: string;
  dotColor: string;
  title: string;
  time: string;
  priceLabel?: string;
  hasCapacity: boolean;
  spotsLeftText?: string;
  full?: boolean;
  signupHref?: string;
};

export function DayColumn({
  label,
  dayNumber,
  isToday,
  recurring,
  special,
}: {
  label: string;
  dayNumber: number;
  isToday: boolean;
  recurring: RecurringCard[];
  special: SpecialCard[];
}) {
  const empty = recurring.length === 0 && special.length === 0;

  return (
    <div className={styles.day}>
      <div className={[styles.header, isToday && styles.headerToday].filter(Boolean).join(" ")}>
        <div className={[styles.label, isToday && styles.labelToday].filter(Boolean).join(" ")}>{label}</div>
        <div className={[styles.date, isToday && styles.dateToday].filter(Boolean).join(" ")}>{dayNumber}</div>
      </div>
      <div className={styles.body}>
        {recurring.map((e) => (
          <EventCard key={e.id} kind="recurring" gameName={e.gameName} dotColor={e.dotColor} title={e.title} time={e.time} />
        ))}
        {special.map((e) => (
          <EventCard
            key={e.id}
            kind="special"
            gameName={e.gameName}
            dotColor={e.dotColor}
            title={e.title}
            time={e.time}
            priceLabel={e.priceLabel}
            hasCapacity={e.hasCapacity}
            spotsLeftText={e.spotsLeftText}
            full={e.full}
            signupHref={e.signupHref}
          />
        ))}
        {empty && <EmptyState size="sm">Nothing on</EmptyState>}
      </div>
    </div>
  );
}
