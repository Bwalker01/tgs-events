import Link from "next/link";
import { CalendarFilters } from "@/components/CalendarFilters";
import styles from "./CalendarHeader.module.css";

export function CalendarHeader({
  prevHref,
  nextHref,
  rangeLabel,
  games,
}: {
  prevHref: string;
  nextHref: string;
  rangeLabel: string;
  games: { id: string; name: string }[];
}) {
  return (
    <div className={styles.header}>
      <div className={styles.brand}>
        <div className={styles.logo}>TGS</div>
        <div>
          <div className={styles.nav}>
            <Link href={prevHref} className={styles.navArrow}>
              ←
            </Link>
            <div className={styles.navLabel}>This week</div>
            <Link href={nextHref} className={styles.navArrow}>
              →
            </Link>
          </div>
          <div className={styles.range}>{rangeLabel}</div>
        </div>
      </div>
      <CalendarFilters games={games} />
    </div>
  );
}
