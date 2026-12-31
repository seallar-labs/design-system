import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { mountFocus, mountMotion } from "@seallar/design-system/kit/motion.mjs";

const read = (name) => readFileSync(new URL(import.meta.resolve("@seallar/design-system/" + name)), "utf8");

test("Motion is an opt-in module with local CSS and a declaration", () => {
  const { motion } = JSON.parse(read("manifest.json")).kit;
  assert.equal(motion.module, "kit/motion.mjs");
  assert.match(read(motion.types), /declare function mountMotion/);
  assert.doesNotMatch(read(motion.css), /@import|url\(|@font-face/i);
  assert.match(read(motion.css), /prefers-reduced-motion: no-preference/);
  assert.match(read(motion.css), /forced-colors: active/);
});

test("One listener set per surface, no intercepted host action or stale handlers", () => {
  const doc = new EventTarget();
  const win = Object.assign(new EventTarget(), { AbortController, Element: class {} });
  doc.defaultView = win;
  const attrs = new Set();
  const root = Object.assign(new EventTarget(), {
    ownerDocument: doc, setAttribute: key => attrs.add(key),
    hasAttribute: key => attrs.has(key), removeAttribute: key => attrs.delete(key),
  });
  const stop = mountMotion(root);
  assert(attrs.has("data-sds-interactive"));
  const tap = () => root.dispatchEvent(Object.assign(new Event("pointerdown"), { isPrimary: true, button: 0 }));
  tap();
  assert(attrs.has("data-sds-pointer"));
  doc.dispatchEvent(new Event("keydown"));
  assert(!attrs.has("data-sds-pointer"));
  tap();
  assert.throws(() => mountMotion(root), /already mounted/);
  assert.equal(root.dispatchEvent(new Event("click", { cancelable: true })), true);
  stop();
  const again = mountMotion(root);
  stop();
  assert(attrs.has("data-sds-interactive"));
  again();
  tap();
  assert.equal(attrs.size, 0);
});

test("Touch focus follows only the active editor through typing and repeated taps", () => {
  class Element extends EventTarget {
    attrs = new Set();
    setAttribute(key) { this.attrs.add(key); }
    hasAttribute(key) { return this.attrs.has(key); }
    removeAttribute(key) { this.attrs.delete(key); }
  }
  const doc = Object.assign(new EventTarget(), { defaultView: { AbortController, Element, HTMLElement: Element } });
  const input = Object.assign(new Element(), { ownerDocument: doc });
  const root = Object.assign(new Element(), { ownerDocument: doc, contains: el => el === input });
  input.matches = selector => selector.includes("input");
  Object.defineProperty(input, "value", { get() { assert.fail("Focus tracking must not read values"); } });
  const marked = () => input.hasAttribute("data-sds-pointer-editor");
  const send = (type, init = {}) => {
    const event = Object.assign(new Event(type, { cancelable: true }), init);
    Object.defineProperty(event, "target", { value: input });
    assert.equal((type === "keydown" ? doc : root).dispatchEvent(event), true);
  };
  const tap = () => send("pointerdown", { isPrimary: true, button: 0, pointerType: "touch" });
  const stop = mountFocus(root);
  tap();
  assert(!marked());
  doc.activeElement = input;
  send("focusin");
  send("keydown", { key: "a" });
  assert(!root.hasAttribute("data-sds-pointer"));
  assert(marked());
  send("focusout");
  assert(!marked());
  send("keydown", { key: "Tab" });
  send("focusin");
  send("pointerdown", { isPrimary: true, button: 2 });
  assert(!marked());
  tap(); // An already focused field receives no new focusin.
  assert(marked());
  send("keydown", { key: "Escape" });
  assert(!marked());
  tap();
  send("keydown", { key: "Tab" });
  assert(!marked());
  tap();
  stop();
  tap();
  assert(!marked());
  assert.equal(root.attrs.size, 0);
});

test("Control weights are shared by navigation, composition and badges", () => {
  const { kit } = JSON.parse(read("manifest.json"));
  const css = read(kit.controls);
  const roles = [...css.matchAll(/--sds-weight-(\w+): clamp/g)].map(m => m[1]);
  assert.deepEqual(roles, ["body", "label", "medium", "emphasis", "action", "title", "amount"]);
  for (const file of [kit.css, kit.navigation.css, kit.composition]) {
    for (const [, key] of read(file).matchAll(/font-weight: var\(--sds-weight-(\w+)/g))
      assert(roles.includes(key), key);
  }
  assert.doesNotMatch(css, /@import|url\(|@font-face/i);
});

test("Shared motion source, compiled CSS and host contract stay together", async () => {
  await import("../scripts/sync-motion.mjs");
  const { motion } = JSON.parse(read("manifest.json")).kit;
  const contract = JSON.parse(read(motion.contract));
  assert.equal(contract.source, motion.tokens);
  const { semantic } = JSON.parse(read(motion.tokens));
  const css = read(motion.css);
  for (const pattern of Object.values(contract.patterns)) {
    for (const key of [pattern.tokens].flat()) {
      const [, name] = key.split(".");
      assert(semantic[name].duration);
      assert(css.includes("--sds-motion-" + name + "-duration"));
    }
  }
  for (const state of Object.keys(contract.patterns.status.states))
    assert(css.includes('[data-sds-state="' + state + '"]'));
  const discrete = css.slice(css.indexOf("/* New transitions"), css.indexOf("@keyframes sds-pop"));
  // The only allowed filter softens the decorative, confirmed glyph.
  const checkCue = "filter: blur(var(--sds-motion-confirmed-blur))";
  assert(discrete.slice(discrete.indexOf("@keyframes sds-confirmed")).includes(checkCue));
  assert.doesNotMatch(discrete.replace(checkCue, ""), /animation-delay|infinite|height:|width:|perspective|filter:/);
  assert.match(discrete, /data-sds-motion="off"/);
});

test("Optional motion styles are local, declared and use defined timing properties", () => {
  const { motion } = JSON.parse(read("manifest.json")).kit;
  const base = read(motion.css);
  for (const asset of Object.values(motion.extensions)) {
    const css = read(asset.css);
    assert.doesNotMatch(css, /@import|url\(|@font-face/i);
    assert.match(css, /prefers-reduced-motion:\s*no-preference/);
    assert.match(css, /data-sds-motion/);
    for (const [, token] of css.matchAll(/var\((--sds-motion-[a-z-]+)/g))
      assert(base.includes(token + ":"), token);
    if (asset.module) {
      const api = read(asset.types);
      for (const [, name] of read(asset.module).matchAll(/export function (\w+)/g))
        assert(api.includes("declare function " + name + "("), name);
    }
  }
});

test("Search clear is synchronous, isolated and emits nothing on repeated clear or read-only fields", async () => {
  const { clearSearch, popSummary } = await import("@seallar/design-system/kit/accents.mjs");
  const changes = [];
  const input = {
    value: "Sample", ownerDocument: { defaultView: { Event } },
    matches: s => s === 'input[type="search"]:enabled',
    closest: () => null, focus() {},
    dispatchEvent(e) { changes.push([this.value, e.type, e.bubbles]); },
  };
  clearSearch(input);
  clearSearch(input);
  assert.deepEqual(changes, [["", "input", true]]);
  input.readOnly = true;
  input.value = "locked";
  clearSearch(input);
  assert.equal(input.value, "locked");
  for (const count of [-1, 1.01, Infinity, "123", Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => popSummary({}, count), RangeError);
});
