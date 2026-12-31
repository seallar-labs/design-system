// Optional offline check. Use an existing Playwright installation via NODE_PATH.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium, webkit } = createRequire(import.meta.url)("playwright");
const url = new URL("../dist/index.html#navigation", import.meta.url).href;
const engine = process.argv.includes("--webkit") ? webkit : chromium;
const browser = await engine.launch(engine === chromium ?
  { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => { if (/^https?:/.test(r.url())) errors.push(r.resourceType()); });
  await p.goto(url);
  const nav = p.locator(".sds-bottom-tabs");
  const inbox = nav.locator("[data-page=inbox]");
  const more = nav.locator("[data-sds-more]");
  const tap = (selector) => p.locator(selector).tap();
  await nav.waitFor();
  const scope = p.locator(".sds-header-scope");
  const profile = p.locator(".sds-header-profile");
  await scope.press("Enter");
  const team = p.locator("#nav-scope select");
  await team.selectOption({ index: 1 });
  assert.equal(await p.locator("#nav-current-team").innerText(), await team.inputValue());
  await profile.tap();
  assert(await team.isHidden());
  assert(await p.locator("#nav-profile").isVisible());
  await profile.press("Escape");
  assert(await p.locator("#nav-profile").isHidden());
  assert(await profile.evaluate((el) => el === document.activeElement));
  await scope.tap();
  await team.selectOption({ index: 0 });
  await team.press("Escape");
  assert(await scope.evaluate((el) => el === document.activeElement));
  const centers = () => p.locator("#nav-bell svg, [data-page=inbox] svg").evaluateAll((icons) =>
    icons.map((icon) => {
      const box = icon.getBoundingClientRect();
      const badge = icon.nextElementSibling?.getBoundingClientRect();
      const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
      if (badge && Math.abs(badge.left - cx - 2) > 0.6) throw Error("Moving badge origin");
      if (badge && !icon.nextElementSibling.hasAttribute("data-wide") && (Math.abs(badge.x + badge.width / 2 - cx - 10) > 1 ||
          Math.abs(badge.y + badge.height / 2 - cy + 8) > 1)) throw Error("Counter anchor");
      return [cx, cy];
    }));
  const initial = await centers();
  assert.equal(initial.length, 2);
  for (const count of [12, 204]) {
    await tap('[data-nav-count="' + count + '"]');
    assert.deepEqual(await centers(), initial);
  }
  await tap('[data-nav-count="0"]');
  assert.equal(await p.locator(".sds-count").count(), 0);
  assert.deepEqual(await centers(), initial);
  await tap('[data-nav-count="3"]');
  await nav.evaluate((el) => el.addEventListener("animationstart", (e) => {
    if (e.animationName === "sds-dock-glide") el.dataset.traveled = "yes";
  }));
  await inbox.tap();
  await p.locator('[data-traveled="yes"]').waitFor();
  await nav.locator("[data-sds-glide]").waitFor({ state: "detached" });
  assert.equal(await inbox.getAttribute("aria-current"), "page");
  assert.deepEqual(await centers(), initial);
  await nav.evaluate((el) => delete el.dataset.traveled);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 320, height: 640 });
  await p.selectOption("#language", "en");
  await tap('[data-nav-scale="200"]');
  await tap('[data-nav-count="204"]');
  assert.equal(await nav.locator(".sds-tab:visible").count(), 3);
  assert.equal(await inbox.locator(".sds-count [aria-hidden]").textContent(), "99+");
  assert.equal(await nav.getByRole("button", { name: /204.*Inbox/ }).count(), 1);
  await more.press("Enter");
  await p.keyboard.press("Escape");
  await nav.locator("[data-sds-more]:focus").waitFor();
  await more.tap();
  await tap('[data-go="assets"]');
  assert.equal(await more.getAttribute("aria-current"), "true");
  await inbox.tap();
  for (const mode of ["labels", "icons", "active", "auto"]) {
    await tap("[data-nav-layout=" + mode + "]");
    const items = await nav.locator(".sds-tab:visible").evaluateAll((buttons) =>
      buttons.map((b) => {
        const r = b.getBoundingClientRect();
        return [r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth + 1 &&
          b.scrollWidth <= b.clientWidth + 1, r.top];
      }));
    assert.equal(items.length, mode === "auto" ? 3 : 5);
    assert(items.every(([fits]) => fits), mode);
    if (mode === "icons" || mode === "active") {
      assert(await nav.locator(".sds-tab:visible").evaluateAll((buttons) =>
        buttons.every((button) => {
          const box = button.getBoundingClientRect();
          const svg = button.querySelector("svg").getBoundingClientRect();
          return Math.abs(svg.top + svg.height / 2 - box.top - box.height / 2) <= 0.6;
        })), mode + " vertical center");
    }
    if (mode !== "labels") assert.equal(new Set(items.map(([, y]) => y)).size, 1, mode);
  }
  assert.equal(await nav.getAttribute("data-traveled"), null);
  await tap('[data-nav-scale="100"]');
  await p.setViewportSize({ width: 1280, height: 850 });
  for (const palette of ["blue", "yellow", "pine", "graphite", "plum"]) {
    await p.selectOption("#nav-theme", palette);
    for (const mode of ["light", "dark"]) {
      await tap(".nav-lab [data-mode=" + mode + "]");
      const ok = await inbox.evaluate((b) => {
        const fill = getComputedStyle(b, "::after").backgroundColor;
        const ink = getComputedStyle(b).color;
        const count = getComputedStyle(b.querySelector(".sds-count"));
        const lum = (rgb) => rgb.match(/\d+/g).slice(0, 3).reduce((sum, n, i) => {
          const v = Number(n) / 255;
          return sum + [0.2126, 0.7152, 0.0722][i] *
            (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
        }, .05);
        const ratio = lum(fill) / lum(ink);
        return count.color === fill && count.backgroundColor === ink && Math.max(ratio, 1 / ratio) >= 4.5;
      });
      assert(ok, palette + " " + mode);
    }
  }
  assert.deepEqual(errors, []);
  console.log(engine.name(), "navigation, 4 layouts, focus, motion, 10 theme pairs and counts passed");
} finally {
  await browser.close();
}
