import type { createElement, ReactElement } from "react";
export type AddressFamily = "evm" | "solana";
type CopyProps = { value: string; label: string; copied?: boolean; onCopy(value: string): void; className?: string };
export declare const copyFeedbackMs: 1500;
export declare function lookalikeDifferences(values: readonly string[], family?: AddressFamily): ReadonlyMap<string, readonly number[]>;
export declare function similarAddresses(values: readonly string[], family?: AddressFamily): ReadonlySet<string>;
export declare function createIdentity(h: typeof createElement): {
  AddressText(props: { value: string; family?: AddressFamily; id?: string; className?: string; compact?: boolean; as?: "code" | "bdi"; highlight?: readonly number[] }): ReactElement;
  CopyAddressButton(props: CopyProps & { addressId: string }): ReactElement;
  CopyIdentifierButton(props: CopyProps & { targetId: string }): ReactElement;
  AssetMark(props: {
    asset: "eth" | "usdc" | "sol" | "unknown";
    network: "base" | "base-sepolia" | "ethereum" | "solana" | "unknown";
    size?: "small" | "regular" | "large";
  }): ReactElement;
};
