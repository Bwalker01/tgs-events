import { apiGet } from "@/lib/api";
import type { GameDTO } from "@tgs/shared";
import styles from "./Footer.module.css";

export async function Footer() {
  const games = await apiGet<GameDTO[]>("/api/games");

  return (
    <>
      <div className={styles.footer}>
        <div className={styles.about}>
          <div className={styles.wordmark}>The Grand Strategium</div>
          <div className={styles.address}>
            Lowtown, Pudsey
            <br />
            Tue&ndash;Sun, 11am&ndash;9pm &middot; Closed Mondays
          </div>
        </div>
        <div className={styles.column}>
          <div className={styles.heading}>GAMES</div>
          <div className={styles.gamesList}>
            {games.map((g) => (
              <div key={g.name}>{g.name}</div>
            ))}
          </div>
        </div>
        <div className={styles.columnWide}>
          <div className={styles.heading}>COMMUNITY</div>
          <div className={styles.communityText}>
            Join the WhatsApp community for each game — ask a staff member for the invite link in
            store.
          </div>
        </div>
      </div>
      <div className={styles.copyright}>© 2026 Ironhold Games</div>
    </>
  );
}
