/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { createElement, ReactElement } from "react";

export type AmountProps = {
  /** Exact, already formatted text from the host's display formatter. */
  value: string;
  /** Omit when unknown. The kit will not guess the decimal marker. */
  decimalSeparator?: string;
  /** Omit only when the amount's row already has a visible unit. */
  unit?: string;
  className?: string;
  valueClassName?: string;
  unitClassName?: string;
};

export declare function createAmount(h: typeof createElement): (props: AmountProps) => ReactElement;
