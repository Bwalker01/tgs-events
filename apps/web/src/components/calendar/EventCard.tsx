import type { CSSProperties } from "react";
import { Tag, Button, ButtonLink } from "@/components/ui";
import styles from "./EventCard.module.css";

type EventCardProps =
  | {
      kind: "recurring";
      gameName: string;
      dotColor: string;
      title: string;
      time: string;
    }
  | {
      kind: "special";
      gameName: string;
      dotColor: string;
      title: string;
      time: string;
      priceLabel?: string;
      hasCapacity: boolean;
      spotsLeftText?: string;
      full?: boolean;
      signupHref?: string;
    };

const RECURRING_TAG = { tone: "info", label: "WEEKLY" } as const;
const LIMITED_TAG = { tone: "warning", label: "LIMITED" } as const;
const OPEN_TAG = { tone: "success", label: "OPEN" } as const;

export function EventCard(props: EventCardProps) {
  const gameColorStyle = { "--game-color": props.dotColor } as CSSProperties;
  const tag = props.kind === "recurring" ? RECURRING_TAG : props.hasCapacity ? LIMITED_TAG : OPEN_TAG;

  return (
    <div className={[styles.card, styles[props.kind]].join(" ")} style={gameColorStyle}>
      <div className={styles.gameRow}>
        <div className={styles.gameName}>{props.gameName}</div>
        {props.kind == "special" && props.hasCapacity &&
          <div className={styles.signup}>
          {(props.full ? (
            <Button variant="ghost" size="xs" disabled>
              Full
            </Button>
          ) : (
            <ButtonLink href={props.signupHref ?? "#"} variant="primary" size="xs">
              Sign up
            </ButtonLink>
        ))}
        </div>
        }
      </div>
      <div className={styles.title}>{props.title}</div>

      {props.kind === "special" && (props.priceLabel || props.hasCapacity) && (
        <div
          className={[styles.bottomRow, !props.priceLabel && styles.bottomRowEnd].filter(Boolean).join(" ")}
        >
          {props.priceLabel && <div className={styles.price}>{props.priceLabel}<span className={styles.time}>/pp</span></div>}
          {props.kind === "special" && props.hasCapacity && (
            !props.full ?
            (<div className={styles.spotsLeft}>
              <span className={styles.spotsLeftDot} />
                {props.spotsLeftText}
            </div>) :
            (<div className={styles.noSpotsLeft}>
              <span className={styles.noSpotsLeftDot} />
              Full
            </div>)
          )}
        </div>
      )}

      <div className={styles.timeRow}>
        <div className={styles.time}>{props.time}</div>
        <Tag className={styles.tag} tone={tag.tone} variant="text">
          {tag.label}
        </Tag>
      </div>

    </div>
  );
}
