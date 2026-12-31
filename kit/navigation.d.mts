import type { createElement, ReactElement, ReactNode } from "react";
/** Zero and missing values hide the badge. The exact value is never abbreviated for AT. */
export declare function countBadge(count?: number | null): Readonly<{
  text: string;
  exact: string;
  wide: boolean;
}> | null;
/** Owns the count only, preserving the icon and the parent's accessible name. */
export declare function setCountBadge(anchor: HTMLElement, count?: number | null): void;
/** Observe a host-controlled navigation landmark. Call the returned cleanup on unmount. */
export declare function mountBottomTabs(nav: HTMLElement): () => void;
/** Bind local header disclosures. The host supplies labelled buttons, panels and actions. */
export declare function mountWorkspaceHeader(root: HTMLElement): () => void;
/** Bind once with React 19 createElement. Supply a stable per-instance id from useId. */
export declare function createWorkspaceHeader(h: typeof createElement): (props: {
  id: string;
  layout?: "scope" | "brand";
  className?: string;
  organization: string;
  tenant: string;
  scopeLabel: string;
  profileLabel: string;
  initial: string;
  logo: ReactNode;
  bell: ReactNode;
  account: ReactNode;
  pickers: ReactNode;
}) => ReactElement;
