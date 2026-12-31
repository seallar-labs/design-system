/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { ComponentPropsWithRef as Props, ReactElement, createElement } from "react";

type Button = Omit<Props<"button">, "type" | "aria-pressed" | "aria-expanded">;
type FilterButtonProps = Button & {
  "aria-expanded": boolean;
  "aria-controls": string;
  count?: number;
};
type FilterChipProps = Button & (
  | { removeLabel: string; "aria-pressed"?: never }
  | { removeLabel?: never; "aria-pressed"?: boolean }
);

export declare function createFilters(h: typeof createElement): {
  FilterButton: (props: FilterButtonProps) => ReactElement;
  FilterChip: (props: FilterChipProps) => ReactElement;
};
