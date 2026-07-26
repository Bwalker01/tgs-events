import type { HTMLAttributes } from "react";
import styles from "./Card.module.css";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Drop the drop-shadow — used for list cards embedded in a page that
   * already has its own elevation (admin/organiser row lists). */
  flat?: boolean;
}

export function Card({ flat, className, ...rest }: CardProps) {
  return <div className={[styles.card, flat && styles.flat, className].filter(Boolean).join(" ")} {...rest} />;
}
