import type { createElement, ReactElement } from "react";
export declare const copyFeedbackMs: 1500;
export declare function lookalikeDifferences(values: readonly string[]): ReadonlyMap<string, readonly number[]>;
export declare function similarAddresses(values: readonly string[]): ReadonlySet<string>;
export declare function createIdentity(h: typeof createElement): {
  AddressText(props: { value: string; id?: string; className?: string; compact?: boolean; as?: "code" | "bdi"; highlight?: readonly number[] }): ReactElement;
  CopyAddressButton(props: { value: string; label: string; addressId: string; copied?: boolean; onCopy(value: string): void; className?: string }): ReactElement;
  AssetMark(props: {
    asset: "eth" | "usdc" | "unknown";
    network: "base" | "base-sepolia" | "ethereum" | "unknown";
    size?: "small" | "regular" | "large";
  }): ReactElement;
};
