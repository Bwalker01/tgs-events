import { WEEKDAYS, addDays, isSameUtcDate, dotColor, priceLabel, spotsLeft } from "@tgs/shared";
import type { CalendarResponseDTO } from "@tgs/shared";
import { Card } from "@/components/ui";
import { CalendarHeader } from "./CalendarHeader";
import { DayColumn } from "./DayColumn";
import styles from "./Calendar.module.css";

export function Calendar({
  games,
  recurring,
  special,
  weekStart,
  filterGame,
}: {
  games: CalendarResponseDTO["games"];
  recurring: CalendarResponseDTO["recurring"];
  special: CalendarResponseDTO["special"];
  weekStart: Date;
  filterGame: string;
}) {
  const today = new Date();
  const weekDates = WEEKDAYS.map((_, i) => addDays(weekStart, i));
  const rangeLabel = `${weekDates[0].getUTCDate()}–${weekDates[6].getUTCDate()} ${weekDates[6]
    .toLocaleDateString("en-GB", { month: "short" })
    .toUpperCase()}`;

  const prevWeek = addDays(weekStart, -7).toISOString().slice(0, 10);
  const nextWeek = addDays(weekStart, 7).toISOString().slice(0, 10);
  const qs = (week: string) => {
    const p = new URLSearchParams();
    p.set("week", week);
    if (filterGame !== "all") p.set("game", filterGame);
    return `/?${p.toString()}`;
  };

  return (
    <Card className={styles.wrapper}>
      <CalendarHeader
        prevHref={qs(prevWeek)}
        nextHref={qs(nextWeek)}
        rangeLabel={rangeLabel}
        games={games.map((g) => ({ id: g.id, name: g.name }))}
      />
      <div className={styles.grid}>
        {WEEKDAYS.map((label, i) => {
          const date = weekDates[i];
          const dayRecurring = recurring
            .filter((e) => e.dayOfWeek === i && (filterGame === "all" || e.gameId === filterGame))
            .map((e) => ({
              id: e.id,
              gameName: e.gameName,
              dotColor: dotColor(e.gameHue),
              title: e.title,
              time: e.time,
            }));

          const daySpecial = special
            .filter((e) => isSameUtcDate(new Date(e.date), date) && (filterGame === "all" || e.gameId === filterGame))
            .map((e) => {
              const hasCapacity = e.capacity != null;
              const cap = e.capacity ?? 0;
              const spaces = spotsLeft(e.filled, e.capacity ?? 0);
              return {
                id: e.id,
                gameName: e.gameName,
                dotColor: dotColor(e.gameHue),
                title: e.title,
                time: e.time,
                priceLabel: e.price != null ? `${priceLabel(e.price)}` : undefined,
                hasCapacity,
                spotsLeftText: hasCapacity ? spaces == 1 ? `${spaces} space` : `${spaces} spaces` : undefined,
                full: hasCapacity && e.filled >= cap,
                signupHref: `/events/${e.id}/signup`,
              };
            });

          return (
            <DayColumn
              key={label}
              label={label}
              dayNumber={date.getUTCDate()}
              isToday={isSameUtcDate(date, today)}
              recurring={dayRecurring}
              special={daySpecial}
            />
          );
        })}
      </div>
    </Card>
  );
}
