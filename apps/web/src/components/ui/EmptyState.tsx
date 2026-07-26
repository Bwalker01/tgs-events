import type { ReactNode } from "react";
import styles from "./EmptyState.module.css";

export type EmptyStateSize = "sm" | "md";

export function EmptyState({ children, size = "md" }: { children: ReactNode; size?: EmptyStateSize }) {
  return <div className={[styles.empty, styles[size]].join(" ")}>{children}</div>;
}
