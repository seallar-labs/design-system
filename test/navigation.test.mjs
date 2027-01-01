import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createWorkspaceHeader, countBadge, mountBottomTabs, setCountBadge, mountWorkspaceHeader } from "@seallar/design-system/kit/navigation.mjs";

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
  for (const fn of [mountBottomTabs, createWorkspaceHeader, mountWorkspaceHeader, setCountBadge, countBadge])
    assert(read(navigation.types).includes("declare function " + fn.name + "("));
  const paths = JSON.parse(read(navigation.icons));
  assert.deepEqual(Object.keys(paths).sort(), ["alert", "arrowDown", "arrowRight", "arrowUp", "assets", "audit", "back", "bell", "building", "calendar", "check", "clock", "device", "dismiss", "edit", "forward", "home", "inbox", "info", "invite", "menu", "permissions", "plus", "refresh", "signout", "team", "transfer", "wallet"]);
  assert.equal(new Set(Object.values(paths)).size, Object.keys(paths).length);
  for (const path of Object.values(paths)) assert.match(path, /^[Mm][\d\s.MmLlHhVvCcAaZz,-]+$/);
  assert.doesNotMatch(read(navigation.css), /@import|url\(|@font-face/i);
});

test("Header binds dedicated account and scope slots without hiding the bell", () => {
  const Header = createWorkspaceHeader((tag, props, ...children) => ({ tag, props, children }));
  const values = {
    id: "demo", organization: "Studio", tenant: "Operations", profileLabel: "My account",
    scopeLabel: "Studio Operations", initial: "A", logo: "mark", bell: "alerts",
    account: "actions", pickers: "choices",
  };
  const header = Header(values);
  assert.equal(header.props.ref, mountWorkspaceHeader);
  const [row, profile, scope] = header.children;
  assert.equal(row.children[1].props["aria-controls"], scope.props.id);
  assert.equal(row.children[3].props["aria-controls"], profile.props.id);
  assert.equal(row.children[2], "alerts");
  assert.equal(scope.props.hidden, true);
  assert.equal(profile.props.hidden, true);
  assert.equal(Header({ ...values, layout: "brand" }).children[2].props.hidden, false);
});
