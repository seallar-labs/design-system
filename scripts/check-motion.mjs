// Optional local Playwright, like check-navigation.mjs. No network or installs.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium, webkit } = createRequire(import.meta.url)("playwright");
const engine = process.argv.includes("--webkit") ? webkit : chromium;
const browser = await engine.launch(engine === chromium
  ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  p.setDefaultTimeout(7500);
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  await p.route(/^https?:/, r => { errors.push(r.request().resourceType()); return r.abort(); });
  await p.goto(new URL("../dist/index.html#motion", import.meta.url).href);
  const grid = p.locator("#mx-grid");
  await grid.waitFor();
  await p.evaluate(() => document.fonts.ready);
  assert.equal(await grid.locator("section").count(), 10);
  const sample = id => grid.locator('[data-pattern="' + id + '"]');
  const controls = id => sample(id).locator("button");
  const heading = p.locator(".mx-collection h2");
  await p.locator(".mx-link").press("Enter");
  assert(await heading.evaluate(e => e === document.activeElement));
  const layout = async label => {
    const failures = await grid.evaluate(el => {
      const issues = [];
      for (const node of [el, ...el.querySelectorAll("section,button,.mx-stage")]) {
        if (node.hidden || !node.getClientRects().length) continue;
        const rect = node.getBoundingClientRect();
        if (rect.left < -1 || rect.right > innerWidth + 1 ||
            // Avatars intentionally overlap their buttons by 4px. Check their enclosing stage.
            (!node.matches("[data-sds-avatars] > button, [data-sds-stack]") && node.scrollWidth > node.clientWidth + 1) ||
            (node.matches("button") && (node.offsetWidth < 44 || node.offsetHeight < 44)))
          issues.push([node.closest("section")?.dataset.pattern, node.tagName, node.clientWidth, node.scrollWidth]);
      }
      return issues;
    });
    assert.deepEqual(failures, [], label + " " + JSON.stringify(failures));
  };
  let runs = 0;
  for (const width of [320, 390, 1440]) {
    await p.setViewportSize({ width, height: 844 });
    // Responsive breakpoints remount the whole lab. Wait for the new controls.
    await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    for (const scheme of ["light", "dark"]) {
      await p.locator('.motion-lab [data-mode="' + scheme + '"]').click();
      for (const setting of ["on", "off", "reduced"]) {
        const moving = setting === "on";
        const label = [width, scheme, setting].join("/");
        await p.emulateMedia({ reducedMotion: setting === "reduced" ? "reduce" : "no-preference" });
        const mode = setting === "off" ? "off" : "on";
        await p.locator('[data-compare-motion="' + mode + '"]').click();
        assert.equal(await p.locator(".mx-collection").getAttribute("data-sds-motion"), mode === "off" ? "off" : null);
        const result = await grid.evaluate(root => {
          const section = id => root.querySelector('[data-pattern="' + id + '"]');
          const choose = id => section(id).querySelector("button");
          const digits = section(2).querySelector("[data-sds-number]");
          const count = digits.textContent;
          const search = section(11).querySelector("input");
          search.value = "Synthetic text";
          const effects = {};
          for (const id of [2, 4, 8, 9, 11, 13, 14, 15, 19]) {
            const area = section(id);
            void area.offsetWidth;
            choose(id).click();
            effects[id] = [...new Set(area.getAnimations({ subtree: true })
              .map(a => a.animationName || a.transitionProperty))];
          }
          const changes = [count !== digits.textContent, search.value === "",
            document.activeElement === search, !section(11).textContent.includes("Synthetic text"),
            !root.querySelector("#mx-learn-note").hidden];
          for (const id of [14, 15]) {
            const stage = section(id);
            const example = stage.querySelector("[data-sds-shimmer]");
            const toggle = stage.querySelector("[data-pause]");
            const style = () => getComputedStyle(example, id === 15 ? "::before" : null);
            changes.push(example.getAttribute("aria-busy") === "true");
            if (style().animationName !== "none") {
              toggle.click();
              changes.push(style().animationPlayState === "paused");
              toggle.click();
              changes.push(style().animationPlayState === "running");
            }
          }
          return { effects, changes };
        });
        assert(result.changes.every(Boolean), label);
        for (const [id, expected] of Object.entries({
          2: "sds-number", 4: "sds-burst", 8: "transform", 9: "transform", 11: "sds-dissolve",
          13: "sds-line-rise", 14: "sds-ink-sweep", 15: "sds-halo", 19: "transform",
        })) {
          assert.equal(result.effects[id].includes(expected), moving, label + " " + id + " " + result.effects[id]);
        }
        await layout(label);
        for (const id of [8, 9, 14, 15, 19]) await controls(id).first().evaluate(e => e.click());
        assert(await grid.locator("#mx-learn-note").isHidden());
        for (const id of [14, 15]) {
          const sampleArea = sample(id).locator("[data-sds-shimmer]");
          assert.equal(await sampleArea.getAttribute("aria-busy"), "false");
          assert.equal(await sampleArea.evaluate(e => e.getAnimations({ subtree: true }).length), 0);
        }
        // The next matrix cell must not count a still-returning fan from this one.
        // Examine the reverse transition too, before changing the preference.
        const seconds = await grid.evaluate(async root => {
          const durations = [...root.querySelectorAll("[data-sds-avatars] button span, [data-sds-stack] > span, [data-sds-learn] svg")]
            .map(e => parseFloat(getComputedStyle(e).transitionDuration));
          const finite = root.getAnimations({ subtree: true }).filter(a => Number.isFinite(a.effect.getComputedTiming().endTime));
          await Promise.allSettled(finite.map(a => a.finished));
          return durations;
        });
        assert(seconds.length >= 8 && seconds.every(n => moving ? n > 0 : n === 0), label + " " + seconds);
        runs++;
      }
    }
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.setViewportSize({ width: 320, height: 785 });
  await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  const favorite = controls(18);
  await favorite.scrollIntoViewIfNeeded();
  const edges = await favorite.evaluate(el => {
    // Exercise the original 44px contract, even when the example draws a larger circle.
    el.style.height = el.style.width = "44px";
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const initial = el.getBoundingClientRect();
    const x = initial.left + 1, y = initial.top + initial.height / 2;
    const emit = type => el.dispatchEvent(new PointerEvent(type, {
      bubbles: true, pointerId: 1, pointerType: "touch", isPrimary: true, clientX: x, clientY: y, button: 0
    }));
    emit("pointerdown");
    const test = ms => {
      for (const animation of el.getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime = ms;
      }
      const rect = el.getBoundingClientRect();
      return rect.height >= 44 && rect.width >= 44 &&
        [x, initial.right - 1].every(px => el.contains(document.elementFromPoint(px,y)));
    };
    const down = test(82);
    emit("pointerup");
    el.click();
    const mid = [0, 12, 70, 132, 215].every(test);
    const pop = getComputedStyle(el.querySelector("svg")).animationName;
    for (const a of el.getAnimations({ subtree: true })) a.finish();
    el.style.height = el.style.width = "";
    return { down, mid, pop };
  });
  assert.deepEqual(edges, { down: true, mid: true, pop: "sds-pop" });
  await favorite.tap();
  assert.equal(await favorite.getAttribute("aria-pressed"), "false");
  await favorite.press("Space");
  assert.equal(await favorite.getAttribute("aria-pressed"), "true");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await favorite.tap();
  assert.equal(await favorite.getAttribute("aria-pressed"), "false");
  assert.equal(await favorite.evaluate(e => e.getAnimations({ subtree: true }).length), 0);
  await p.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  for (const lang of ["ko", "ja", "zh-CN", "zh-TW", "en"]) {
    await p.selectOption("#language", lang);
    await layout("320px large text " + lang);
  }
  await p.setViewportSize({ width: 1440, height: 1050 });
  await p.evaluate(() => {
    document.documentElement.style.fontSize = "";
    document.body.style.zoom = "2";
  });
  await grid.waitFor();
  await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  await layout("1440px with 2x CSS zoom");
  assert.deepEqual(errors, []);
  console.log(engine.name(), runs, "motion conditions, 44px favorite edges, touch, keyboard, 5 large-text locales");
} finally {
  await browser.close();
}
