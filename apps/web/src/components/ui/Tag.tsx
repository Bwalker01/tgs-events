import type { ReactNode } from "react";
import styles from "./Tag.module.css";

// Every pill/badge/status-label in the app goes through this one component,
// colored from the tone classes in Tag.module.css instead of each caller
// hardcoding its own oklch values.

export type TagTone = "accent" | "info" | "success" | "warning" | "danger" | "neutral";
export type TagVariant = "solid" | "text";

interface TagProps {
  tone: TagTone;
  /** "solid": pill with a background (event-type badge, status pill).
   * "text": no background, just colored text (WEEKLY/LIMITED calendar tags). */
  variant?: TagVariant;
  mono?: boolean;
  children: ReactNode;
  className?: string;
}

export function Tag({ tone, variant = "solid", mono, children, className }: TagProps) {
  return (
    <span className={[styles.tag, styles[variant], styles[tone], mono && styles.mono, className].filter(Boolean).join(" ")}>
      {children}
    </span>
  );
}
