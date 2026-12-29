import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

// Use the production renderer in this isolated test file, as on Cloudflare.
process.env.NODE_ENV = "production";
const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { FixedPaymentSummary, FixedBillMenu } = await import("../src/generated/fixed-spending.js");

function summary(changes = {}) {
  return renderToStaticMarkup(createElement(FixedPaymentSummary, {
    total: 300, paid: 120, due: 180, paidCount: 2, dueCount: 1,
    filter: "due", onFilter() {}, disabled: false,
    formatMoney: value => "SAR " + value.toFixed(2),
    ...changes,
  }));
}

test("the payment meter uses amounts and labels each filter with its bill count", () => {
  const view = summary();
  assert.match(view, /SAR 300\.00/);
  assert.match(view, />40% paid</);
  assert.match(view, /All \(3\)/);
  assert.match(view, /aria-label="Paid \(2\): SAR 120\.00" aria-pressed="false"/);
  assert.match(view, /aria-label="Due \(1\): SAR 180\.00" aria-pressed="true"/);
  assert.match(summary({ filter: "paid" }), /aria-label="Paid \(2\): SAR 120\.00" aria-pressed="true"/);
});

test("an empty or zero-cost cycle keeps its filters without a meaningless ratio", () => {
  for (const dueCount of [0, 1]) {
    const view = summary({ total: 0, paid: 0, due: 0, paidCount: 0, dueCount });
    assert.doesNotMatch(view, /NaN|Infinity|% paid|fixed-payment-track/);
    assert.ok(view.includes("Due (" + dueCount + ")"));
    assert.ok(view.includes("All (" + dueCount + ")"));
  }
});

test("a small outstanding amount still appears as partially paid", () => {
  assert.match(summary({ paid: 299.99, due: 0.01 }), /&gt;99% paid/);
  assert.match(summary({ paid: 0.01, due: 299.99 }), /&lt;1% paid/);
  assert.match(summary({ paid: 300, due: 0, dueCount: 0 }), />100% paid</);
  assert.match(summary({ paid: 0, due: 300, paidCount: 0 }), />0% paid</);
});

test("arranging bills locks both the all button and the meter filters", () => {
  const view = summary({ filter: "all", disabled: true });
  assert.match(view, /<button [^>]*disabled=""[^>]*aria-pressed="true"/);
  assert.match(view, /<fieldset [^>]*disabled=""/);
});

test("each bill menu starts closed with the escaped bill name", () => {
  const view = renderToStaticMarkup(createElement(FixedBillMenu, {
    name: "Utilities & <rent>", paid: false, recurring: true, busy: false,
    onRemove() {}, onPaid() {},
  }));
  assert.match(view, /aria-label="More options for Utilities &amp; &lt;rent&gt;"/);
  assert.match(view, /aria-haspopup="menu"/);
  assert.match(view, /aria-expanded="false"/);
  assert.doesNotMatch(view, /<rent>|role="menuitem"/);
});

test("the checked-in controls match their app wrapper", () => {
  const read = path => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const digest = createHash("sha256").update(read("../tools/fixed-ui/controls.jsx")).digest("hex");
  const bundle = read("../src/generated/fixed-spending.js");
  assert.ok(bundle.split("\n", 1)[0].endsWith(digest), "Run npm run build:fixed-ui after editing controls.jsx");
});
