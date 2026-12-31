/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { ComponentPropsWithRef as Props, ReactElement, ReactNode, createElement } from "react";
type Control<T> = (props: T) => ReactElement;
export declare function createControls(h: typeof createElement): {
  Input: Control<Props<"input">>;
  Select: Control<Props<"select">>;
  TextArea: Control<Props<"textarea">>;
  SearchField: Control<Omit<Props<"input">, "type">>;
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
