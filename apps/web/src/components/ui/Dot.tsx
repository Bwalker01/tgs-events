import type { CSSProperties } from "react";
import styles from "./Dot.module.css";

export type DotSize = "sm" | "lg";

interface DotProps {
  color: string;
  size?: DotSize;
}

// The only inline `style` left in the app: `color` is an arbitrary
// runtime-computed oklch string (dotColor(hue) from @tgs/shared, a
// continuous 0-360 value — not a finite design-system enum), so it can't
// become a static CSS class. It's threaded through as a CSS custom
// property only, never a direct visual property.
export function Dot({ color, size = "sm" }: DotProps) {
  return (
    <div
      className={[styles.dot, styles[size]].join(" ")}
      style={{ "--dot-color": color } as CSSProperties}
    />
  );
}
