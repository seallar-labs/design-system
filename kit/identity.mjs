/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
const evm = /^0x[0-9a-fA-F]{40}$/;

// The host supplies the family. Base58 shape is for layout only, never validation.
const solana = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

// A visual cue, never an identity check. Use the interior too, not just the ends.
// The EVM tile uses a folded address. Solana preserves case even for decoration.
function pattern(value) {
  let seed = 17;
  for (const digit of value) seed = (Math.imul(seed, 31) + digit.charCodeAt(0)) >>> 0;
  const colors = ["#4357c4", "#056d78", "#945131", "#6753b0", "#2268ac", "#146e58"];
  const color = colors[seed % colors.length];
  let d = "";
  for (let row = 0; row < 5; row++) {
    for (let x = 0; x < 3; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      if (seed >>> 31 || (x === 2 && row === 2)) {
        d += "M" + (x + 1) + " " + (row + 1) + "h1v1h-1z";
        if (x !== 2) d += "M" + (5 - x) + " " + (row + 1) + "h1v1h-1z";
      }
    }
  }
  return { d, color };
}

// Compare distinct addresses only within one disclosed directory. Differences
// are offsets into the exact original string (including 0x). Using one reference
// per bucket keeps this linear even when many entries share the same ends.
export function lookalikeDifferences(values, family = "evm") {
  const isSolana = family === "solana";
  const offset = isSolana ? 0 : 2;
  const groups = new Map();
  for (const raw of values) {
    if (typeof raw !== "string" || !(isSolana ? solana : evm).test(raw)) continue;
    const value = isSolana ? raw : raw.toLowerCase();
    const key = value.slice(offset, offset + 4) + value.slice(-4);
    if (!groups.has(key)) groups.set(key, new Set());
    groups.get(key).add(value);
  }
  const result = new Map();
  for (const group of groups.values()) {
    if (group.size < 2) continue;
    const [first] = group;
    const positions = new Set();
    for (const value of group) {
      for (let i = offset + 4; i < Math.max(first.length, value.length); i++) {
        if (value[i] !== first[i]) positions.add(i);
      }
    }
    const shared = Object.freeze([...positions].sort((a, b) => a - b));
    for (const value of group) {
      result.set(value, isSolana ? Object.freeze(shared.filter(i => i < value.length)) : shared);
    }
  }
  return result;
}

export function similarAddresses(values, family = "evm") {
  return new Set(lookalikeDifferences(values, family).keys());
}

export const copyFeedbackMs = 1500;

export function createIdentity(h) {
  const path = (d, fill, props) => h("path", { d, fill, ...props });
  const svg = (size, box) => ({ "aria-hidden": true, focusable: "false", width: size, height: size, viewBox: box });
  function AddressText({ value, id, className, compact = false, highlight, as, family = "evm" }) {
    const tag = as === "bdi" ? "bdi" : "code";
    const props = { dir: "ltr", id, className, "aria-label": value, "data-sds-address": compact ? "compact" : "full" };
    const isSolana = family === "solana";
    if (typeof value !== "string" || !(isSolana ? solana.test(value) : family === "evm" && evm.test(value))) {
      return h(tag, props, value);
    }
    props["data-sds-address-family"] = family;
    const { d, color } = pattern(isSolana ? "solana:" + value : value.toLowerCase());
    const tile = h("svg", svg(22, "0 0 7 7"),
      h("rect", { width: 7, height: 7, rx: 1.6, fill: color }), path(d, "#fff"));
    const prefix = isSolana ? "" : "0x";
    const groups = value.slice(prefix.length).match(/.{1,4}/g);
    const marks = new Set(highlight);
    const digits = groups.map((group, i) => {
      const part = i === 0 ? prefix + group : group;
      const offset = i === 0 ? 0 : prefix.length + 4 * i;
      if (!marks.size) return h("span", { key: i }, part);
      const segments = [];
      for (let j = 0; j < part.length;) {
        const start = j++;
        const changed = marks.has(offset + start);
        while (j < part.length && marks.has(offset + j) === changed) j++;
        const text = part.slice(start, j);
        segments.push(changed ? h("mark", { key: start }, text) : text);
      }
      return h("span", { key: i }, ...segments);
    });
    return h(tag, props, tile, h("span", { "data-sds-digits": "" }, ...digits));
  }

  function CopyIdentifierButton({ value, label, targetId, onCopy, className, copied = false }) {
    return h("button", {
      type: "button", className, "data-sds-copy": copied ? "copied" : "", "aria-label": label,
      "aria-describedby": targetId, "aria-controls": targetId,
      onClick: () => onCopy(value),
    }, h("svg", { ...svg(21, "0 0 24 24"), fill: "none", stroke: "currentColor",
      strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" },
      h("g", { "data-copy-glyph": "idle" },
        h("rect", { x: 8.5, y: 8.5, width: 12, height: 12, rx: 3 }),
        h("path", { d: "M5 15.1A3 3 0 0 1 3 12.3V6a3 3 0 0 1 3-3h6.3A3 3 0 0 1 15 5" })),
      h("path", { "data-copy-glyph": "done", d: "m4.8 12 4.5 4.5L19.4 6.4", strokeWidth: 2.35, pathLength: 1 })));
  }

  function CopyAddressButton({ addressId, ...props }) {
    return CopyIdentifierButton({ ...props, targetId: addressId });
  }

  // A single native focus target. Never attach an action to a choice or comparison.
  function WalletAddress({
    value, family, compact, id, highlight, as, className, copyMode = "icon",
    label, copied, onCopy, feedback, field,
  }) {
    const interactive = (copyMode === "icon" || copyMode === "tap") &&
      typeof onCopy === "function" && id && label;
    const text = AddressText({ value, family, compact, highlight, as, id, className: interactive ? undefined : className });
    if (!interactive) return text;
    const props = { className, "data-sds-wallet-address": copyMode };
    if (copyMode === "tap") {
      return h("span", props,
        h("button", {
          type: "button", "data-sds-copy": copied ? "copied" : "", "data-sds-copy-tap": "",
          "aria-label": label, "aria-describedby": id, "aria-controls": id,
          onClick: () => onCopy(value),
        }, text), feedback);
    }
    const flags = field && Object.fromEntries(Object.entries(field).filter(([key, flag]) =>
      /^data-(?!sds-)[a-z0-9-]+$/.test(key) && typeof flag === "boolean"));
    return h("label", props,
      flags ? h("bdi", { dir: "ltr", ...flags }, text) : text,
      CopyAddressButton({ value, addressId: id, label, copied, onCopy }), feedback);
  }

  // Host maps trusted chain and contract metadata to the closed set below.
  // Never resolve artwork from remote URLs, arbitrary markup or token symbols.
  function AssetMark({ asset, network, size = "regular" }) {
    const kind = ["eth", "usdc", "sol"].includes(asset) ? asset : "unknown";
    const net = ["ethereum", "base", "base-sepolia", "solana"].includes(network) ? network : "unknown";
    const diamond = h("g", null, path("M18 5 10 18l8 4 8-4Z", "#fff"),
      path("M18 5v17l8-4Z", "#cad5ff"), path("M10 20.5 18 31l8-10.5-8 4Z", "#fff"),
      path("M18 24.5V31l8-10.5Z", "#cad5ff"));
    const dollar = h("g", { fill: "none", stroke: "#fff", strokeWidth: 2.1, strokeLinecap: "round" },
      h("path", { d: "M12.4 8.8a10.8 10.8 0 0 0 0 18.4M23.6 8.8a10.8 10.8 0 0 1 0 18.4M18 9.8v2.3m0 11.8v2.3M21.8 14.6c-.6-3.6-7.5-3.4-7.5.3 0 4.3 7.6 1.9 7.6 6.1 0 3.8-7.2 4-8 .2" }));
    const stripes = h("g", null,
      path("M8 13l4-5h16l-4 5Z", "#9cf4d7"), path("M8 15.5h16l4 5H12Z", "#b7d6ff"),
      path("M8 28l4-5h16l-4 5Z", "#c6a2ff"));
    const base = path("M7 16.5a11.1 11.1 0 1 1 0 3H18v-3Z", "#fff");
    const unknown = h("circle", { cx: 18, cy: 18, r: 7, fill: "none", stroke: "#fff", strokeWidth: 2.5 });
    const width = size === "small" ? 24 : size === "large" ? 42 : 34;
    return h("svg", { ...svg(width, "0 0 40 40"), "data-sds-asset": kind, "data-network": net },
      h("circle", { cx: 18, cy: 18, r: 18, fill: kind === "eth" ? "#586ccd" : kind === "usdc" ? "#2274cd" : kind === "sol" ? "#21203c" : "#647083" }),
      kind === "eth" ? diamond : kind === "usdc" ? dollar : kind === "sol" ? stripes : unknown,
      h("g", { transform: "translate(22.4 22) scale(.46)" },
        h("rect", { width: 36, height: 36, rx: 11, strokeWidth: 3.2, stroke: "var(--paper,white)",
          fill: net === "ethereum" ? "#263454" : net === "base" ? "#124eff" : net === "base-sepolia" ? "#6540b8" : net === "solana" ? "#21203c" : "#465164" }),
        net === "ethereum" ? diamond : net === "base" || net === "base-sepolia" ? base : net === "solana" ? stripes : unknown));
  }
  return { AddressText, WalletAddress, CopyAddressButton, CopyIdentifierButton, AssetMark };
}
