/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { createElement, ReactElement } from "react";
import type { AmountProps } from "./amount.mjs";

export type FinancialValueProps = {
  /** A localized, explicit missing-value label. Zero must be supplied as "0". */
  unavailable: string;
  /** Omit only if a visible label already identifies the network. */
  network?: string;
  value: string | null;
} & (
  | (Omit<AmountProps, "value"> & { atomic?: false })
  | { atomic: true; className?: string; unit?: never; decimalSeparator?: never }
);

export declare function createFinancialValue(h: typeof createElement):
  (props: FinancialValueProps) => ReactElement;
