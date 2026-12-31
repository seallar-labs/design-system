/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { ComponentPropsWithRef as Props, ReactElement, createElement } from "react";

type Group = Omit<Props<"div">, "role"> & { variant?: "pill" | "line" }
  & ({ "aria-label": string } | { "aria-labelledby": string });
type Choice = Omit<Props<"button">, "type" | "aria-pressed"> & { "aria-pressed": boolean };
export declare function createSegmented(h: typeof createElement): {
  SegmentedControl: (props: Group) => ReactElement;
  Segment: (props: Choice) => ReactElement;
};
