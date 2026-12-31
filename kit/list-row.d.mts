/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { ComponentPropsWithRef as Props, ReactElement, createElement } from "react";

type Action = Omit<Props<"button">, "type">;
export declare function createListRow(h: typeof createElement): {
  ListRow: (props: Props<"li">) => ReactElement;
  RowActions: (props: Props<"div">) => ReactElement;
  RowAction: (props: Action & { chevron?: boolean }) => ReactElement;
  RowSecondary: (props: Action) => ReactElement;
};
