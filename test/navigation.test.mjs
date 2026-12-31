import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { countBadge, mountBottomTabs, setCountBadge, mountWorkspaceHeader } from "@seallar/design-system/kit/navigation.mjs";

test("Badge display caps the visual count only", () => {
  for (const n of [0, null, undefined]) assert.equal(countBadge(n), null);
  for (const n of [1, 9, 10, 99, 100, 204, Number.MAX_SAFE_INTEGER]) {
    assert.deepEqual(countBadge(n), {
      text: n > 99 ? "99+" : String(n), exact: String(n), wide: n >= 10,
    });
  }
  for (const n of [-1, 1.2, NaN, "3", Infinity, Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => countBadge(n), RangeError);
});

test("Navigation assets are available through package subpaths", () => {
  const read = (path) => readFileSync(new URL(import.meta.resolve("@seallar/design-system/" + path)), "utf8");
  const { navigation } = JSON.parse(read("manifest.json")).kit;
  assert.equal(typeof mountBottomTabs, "function");
  assert.equal(typeof setCountBadge, "function");
  for (const fn of [mountBottomTabs, mountWorkspaceHeader, setCountBadge, countBadge])
    assert(read(navigation.types).includes("declare function " + fn.name + "("));
  const paths = JSON.parse(read(navigation.icons));
  assert.deepEqual(Object.keys(paths).sort(), ["assets", "bell", "home", "inbox", "menu", "transfer"]);
  for (const path of Object.values(paths)) assert.match(path, /^M[\d\s.MmLlHhVvCcAaZz,-]+$/);
  assert.doesNotMatch(read(navigation.css), /@import|url\(|@font-face/i);
});
