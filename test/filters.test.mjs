import assert from "node:assert/strict";
import test from "node:test";
import { createFilters } from "@seallar/design-system/kit/filters.mjs";

const { FilterButton, FilterChip } = createFilters(
  (tag, props, ...children) => ({ tag, props, children })
);

test("filter trigger keeps the controlled panel, validation, ref and exact criterion count", () => {
  const onClick = () => {}, ref = {};
  const props = {
    "aria-expanded": false, "aria-controls": "options", "aria-describedby": "invalid",
    onClick, ref, children: "필터", type: "submit",
  };
  const trigger = FilterButton({ ...props, count: 101 });
  assert.equal(trigger.tag, "button");
  assert.equal(trigger.props.type, "button");
  assert.equal(trigger.props["data-sds-filter-button"], "");
  assert.equal(trigger.props["aria-expanded"], false);
  assert.equal(trigger.props["aria-controls"], "options");
  assert.equal(trigger.props["aria-describedby"], "invalid");
  assert.equal(trigger.props.ref, ref);
  assert.equal(trigger.props.onClick, onClick);
  const [swap, label, count] = trigger.children;
  assert.equal(swap.props["data-sds-swap"], "");
  assert.equal(swap.props["aria-hidden"], true);
  assert.equal(swap.children.length, 2);
  assert.equal(label, "필터");
  assert.deepEqual(count.children, [101]);
  for (const value of [undefined, 0, -1, 1.5, Infinity]) {
    assert.equal(FilterButton({ ...props, count: value }).children[2], false);
  }
});

test("period presets and one-shot shortcuts never submit or assume selection", () => {
  const onClick = () => {};
  for (const pressed of [false, true, undefined]) {
    const chip = FilterChip({
      type: "submit", "aria-pressed": pressed, disabled: true, children: "先月", onClick,
    });
    assert.equal(chip.tag, "button");
    assert.equal(chip.props.type, "button");
    assert.equal(chip.props["data-sds-filter-chip"], "preset");
    assert.equal(chip.props["aria-pressed"], pressed);
    assert.equal(chip.props.onClick, onClick);
    assert.equal(chip.props.disabled, true);
    assert.equal(chip.children[1], "先月");
    if (pressed) assert.equal(chip.children[0].props["aria-hidden"], true);
    else assert.equal(chip.children[0], false);
  }
});

test("one native remove action names the criterion and preserves complex content", () => {
  const content = { tag: "bdi", value: "Operations · 2026-12-01 – 2026-12-31" };
  const onClick = () => {};
  const chip = FilterChip({
    removeLabel: "해제", children: content, onClick, "data-filter": "period", "aria-pressed": true,
  });
  assert.equal(chip.tag, "button");
  assert.equal(chip.props.type, "button");
  assert.equal(chip.props["data-sds-filter-chip"], "remove");
  assert.equal(chip.props["data-filter"], "period");
  assert.equal(chip.props["aria-pressed"], undefined);
  assert.equal(chip.props.onClick, onClick);
  const [prefix, value, icon] = chip.children;
  assert.equal(prefix.children.join(""), "해제 ");
  assert.equal(prefix.props["aria-hidden"], undefined);
  assert.equal(value, content);
  assert.equal(icon.props["aria-hidden"], true);
});
