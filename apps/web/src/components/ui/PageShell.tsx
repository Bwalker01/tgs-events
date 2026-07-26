import type { ReactNode } from "react";
import styles from "./PageShell.module.css";

// The two page-level layout wrappers every route uses. Ownership lives at
// the route (page.tsx) level — feature components render their content
// starting from the Card down and don't wrap themselves in these.

export function PageShell({ children }: { children: ReactNode }) {
  return <div className={styles.shell}>{children}</div>;
}

export function CenteredMessage({ children }: { children: ReactNode }) {
  return <div className={styles.centered}>{children}</div>;
}
