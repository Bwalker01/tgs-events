import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

// One source of truth for every button on the site. Variant/size map 1:1 to
// classes in Button.module.css.

export type ButtonVariant = "primary" | "ghost" | "flat" | "danger" | "dangerOutline" | "success";
export type ButtonSize = "lg" | "md" | "sm" | "xs";

function buttonClassName(variant: ButtonVariant, size: ButtonSize, fullWidth: boolean | undefined, className?: string) {
  return [styles.btn, styles[variant], styles[size], fullWidth && styles.fullWidth, className]
    .filter(Boolean)
    .join(" ");
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({ variant = "primary", size = "lg", fullWidth, className, ...rest }: ButtonProps) {
  return <button className={buttonClassName(variant, size, fullWidth, className)} {...rest} />;
}

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

// Same visual variants as Button, for the cases (Sign up, Back to calendar)
// that need to navigate rather than submit/act.
export function ButtonLink({ variant = "primary", size = "lg", fullWidth, className, href, ...rest }: ButtonLinkProps) {
  return <Link href={href} className={buttonClassName(variant, size, fullWidth, className)} {...rest} />;
}
