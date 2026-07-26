import type { ButtonHTMLAttributes } from "react";
import styles from "./IconButton.module.css";

// Square icon-only button for row-level actions (edit / regenerate / copy /
// remove-attendee).

export type IconButtonTone = "neutral" | "accent" | "warning" | "success" | "danger";
export type IconButtonSize = "sm" | "md";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: IconButtonTone;
  size?: IconButtonSize;
}

export function IconButton({ tone = "neutral", size = "sm", className, ...rest }: IconButtonProps) {
  return (
    <button
      className={[styles.btn, styles[size], styles[tone], className].filter(Boolean).join(" ")}
      {...rest}
    />
  );
}
