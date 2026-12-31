/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { ComponentPropsWithRef as Props, ReactElement, ReactNode, createElement } from "react";

type Slots = Partial<Record<"day" | "mark" | "event" | "actor", string>>;
type TimelineItemProps = Props<"li"> & {
  label: ReactNode;
  day: string;
  showDay?: boolean;
  dateTime: string;
  time: string;
  actor?: ReactNode;
  inlineActor?: boolean;
  glyph?: ReactElement;
  tone?: "neutral" | "info" | "pending" | "success" | "danger" | "warning";
};
export declare function createTimeline(h: typeof createElement, classes?: Slots): {
  TimelineList: (props: Omit<Props<"ol">, "role"> & { variant?: "compact" | "record" }) => ReactElement;
  TimelineItem: (props: TimelineItemProps) => ReactElement;
};
