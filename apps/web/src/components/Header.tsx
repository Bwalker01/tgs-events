import Link from "next/link";
import styles from "./Header.module.css";

export function Header() {
  return (
    <div className={styles.header}>
      <Link href="/" className={styles.brand}>
        <div className={styles.logo}>TGS</div>
        <div className={styles.wordmark}>The Grand Strategium</div>
      </Link>
      <div className={styles.nav}>
        <Link href="/" className={styles.navLink}>
          Events &amp; Bookings
        </Link>
      </div>
      <Link href="/admin" className={styles.staffPill}>
        STAFF SIGN-IN
      </Link>
    </div>
  );
}
