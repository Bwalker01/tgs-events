import type { ReactNode } from "react";
import styles from "./Notice.module.css";

// A centered title+description block for full-page error/status messages
// (invalid link, already-paid checkout) — always used inside CenteredMessage.
export function Notice({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className={styles.notice}>
      {title && <div className={styles.title}>{title}</div>}
      <div className={styles.body}>{children}</div>
    </div>
  );
}
