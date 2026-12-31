/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import type { ComponentPropsWithRef as Props, ReactElement, ReactNode, createElement } from "react";
type Component<T> = (props: T) => ReactElement;
type Tone = "neutral" | "info" | "pending" | "success" | "danger" | "warning";
export declare function createPatterns(h: typeof createElement): {
  Disclosure: Component<Props<"details"> & { indicator?: "chevron" | "custom" }>;
  Notice: Component<Props<"div"> & { tone?: Tone; heading?: ReactNode; variant?: "soft" | "inline" }>;
  StateBlock: Component<Omit<Props<"div">, "role"> & {
    state: "empty" | "loading" | "error";
    action?: ReactElement | false | null;
    announce?: "status" | "alert" | false;
  }>;
};
