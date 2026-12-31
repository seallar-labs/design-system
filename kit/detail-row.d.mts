/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { ComponentPropsWithRef, ReactElement, ReactNode, createElement } from "react";

export type DetailRowProps = ComponentPropsWithRef<"div"> & {
  label: ReactNode;
  children: ReactNode;
  note?: ReactNode;
  stacked?: boolean;
};
export declare function createDetailRow(h: typeof createElement): (props: DetailRowProps) => ReactElement;
