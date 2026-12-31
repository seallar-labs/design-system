import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { mountMotion } from "@seallar/design-system/kit/motion.mjs";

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
