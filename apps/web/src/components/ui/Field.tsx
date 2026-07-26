import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import styles from "./Field.module.css";

// Text inputs and selects — both apply the shared field look from
// Field.module.css. `size="sm"` is the compact variant used for filter bars.
// `fullWidth=false` is the one real per-instance width need seen so far
// (OrganiserAdmin's signups event-picker) — a modifier class defined here,
// not a caller override, since callers overriding `width` would fight the
// base `.field` rule under CSS Modules' unordered cross-file cascade.

export type FieldSize = "md" | "sm";

interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: FieldSize;
  fullWidth?: boolean;
}

export function TextInput({ className, size = "md", fullWidth = true, ...rest }: TextInputProps) {
  return (
    <input
      className={[styles.field, styles[size], !fullWidth && styles.auto, className].filter(Boolean).join(" ")}
      {...rest}
    />
  );
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  size?: FieldSize;
  fullWidth?: boolean;
}

export function Select({ className, size = "md", fullWidth = true, ...rest }: SelectProps) {
  return (
    <select
      className={[styles.field, styles[size], !fullWidth && styles.auto, className].filter(Boolean).join(" ")}
      {...rest}
    />
  );
}
