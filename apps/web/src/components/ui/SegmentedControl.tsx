import styles from "./SegmentedControl.module.css";

export type SegmentedControlSize = "md" | "sm";

interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  size?: SegmentedControlSize;
  /** Freezes the whole control (no option reacts to click) and dims every
   * non-selected option — used while editing an existing event, where the
   * type can no longer change. */
  disabled?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  disabled,
}: SegmentedControlProps<T>) {
  return (
    <div className={[styles.track, styles[size], disabled && styles.disabled].filter(Boolean).join(" ")}>
      {options.map((opt) => (
        <div
          key={opt.value}
          onClick={() => !disabled && onChange(opt.value)}
          className={[styles.option, opt.value === value && styles.optionActive].filter(Boolean).join(" ")}
        >
          {opt.label}
        </div>
      ))}
    </div>
  );
}
