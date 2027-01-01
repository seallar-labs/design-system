/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { ComponentPropsWithRef as Props, ReactElement, ReactNode, createElement } from "react";

type Instant = Omit<Props<"time">, "dateTime"> & {
  at: number;
  locale: string;
  timeZone?: string;
  format?: "review" | "review-minute" | Omit<Intl.DateTimeFormatOptions, "timeZone">;
};
type Relative = Omit<Props<"span">, "children"> & {
  seconds: number;
  locale: string;
  display?: "relative" | "countdown";
};
type Step = { id: string; label: ReactNode };
type Progress = (Omit<Props<"ol">, "role" | "children"> & {
  mode?: "ordered";
  steps: readonly Step[];
  current?: string;
  state: "pending" | "unknown" | "denied" | "confirmed";
}) | (Omit<Props<"dl">, "children"> & {
  mode: "parallel";
  steps: readonly (Step & { value: ReactNode })[];
  current?: never;
  state?: never;
});
export declare function deviceTimeZone(): string | null;
export type AlternateZone = { timeZone: string; label: string };
type Alternate = AlternateZone & {
  at: number;
  locale: string;
  sourceOffsetMinutes: number;
  precision?: "minute" | "second";
};
export declare function createChronology(h: typeof createElement): {
  Timestamp: (props: Instant) => ReactElement;
  AlternateTime: (props: Alternate) => ReactElement | null;
  RelativeTime: (props: Relative) => ReactElement;
  ProgressSteps: (props: Progress) => ReactElement;
};
