/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { ComponentPropsWithRef as Props, ReactElement, ReactNode, createElement } from "react";
import type { AlternateZone } from "./chronology.mjs";
type Control<T> = (props: T) => ReactElement;
export type DateTimeFieldProps = Omit<Props<"input">,
  "type" | "value" | "defaultValue" | "children"> & {
    value: string;
    locale: string;
    caption?: ReactNode;
    emptyLabel?: string;
    icon?: ReactNode;
    endIcon?: ReactNode;
  } & (
    | { type: "date" | "month"; zone?: never }
    | { type: "datetime-local"; zone: "local" | "kst"; alternate?: AlternateZone }
  );
export declare function createControls(h: typeof createElement): {
  Input: Control<Props<"input">>;
  DateTimeField: Control<DateTimeFieldProps>;
  Select: Control<Props<"select">>;
  TextArea: Control<Props<"textarea">>;
  SearchField: Control<Omit<Props<"input">, "type">>;
  Field: Control<Omit<Props<"div">, "id" | "children"> & {
    id: string;
    labelClassName?: string;
    describedBy?: string;
    help?: ReactNode;
    error?: ReactNode;
    errorProps?: Omit<Props<"small">, "role" | "id" | "children"> & { [key: `data-${string}`]: unknown };
    layout?: "stack" | "inline";
    children: (binding: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactElement;
  } & ({ label: ReactNode; externalLabel?: false } | { label?: never; externalLabel: true })>;
  ChoiceRow: Control<Omit<Props<"input">, "role" | "type" | "children"> & {
    rowProps?: Props<"label"> & { [key: `data-${string}`]: unknown };
    children: ReactNode;
  } & (
    | { type: "checkbox"; variant?: "consent" | "preference" }
    | { type: "radio"; variant?: "option" | "sort" }
    | { type: "switch"; variant?: never }
  )>;
  SheetHeader: Control<{
    headingId: string;
    title: ReactNode;
    subject?: ReactNode;
    icon?: ReactNode;
    iconState?: "pending" | "unknown" | "denied" | "confirmed";
    closeLabel: string;
    closeIcon: ReactNode;
    onClose: () => void;
    busy?: boolean;
    focusHeading?: boolean;
    classes?: Partial<Record<"header" | "heading" | "title" | "icon" | "subject" | "close", string>>;
  }>;
  SearchIcon: () => ReactElement;
  CheckMark: () => ReactElement;
  SheetBody: Control<Props<"div">>;
  SheetFooter: Control<Props<"div">>;
  Pagination: Control<{
    label: string;
    className?: string;
    previous: ReactElement;
    next: ReactElement;
    children?: ReactNode;
    footer?: boolean;
    landmark?: boolean;
  }>;
};
