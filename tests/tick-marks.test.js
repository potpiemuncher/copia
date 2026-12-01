// Run with: node --test tests/tick-marks.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { tickFractions } = require("../ui/tick-marks.js");

// Expected positions are worked examples from the spec, not recomputed here:
// a week is seven equal day cells, a month is thirty days marked every week.
const WEEKLY = [0.1429, 0.2857, 0.4286, 0.5714, 0.7143, 0.8571];
const MONTHLY = [0.2333, 0.4667, 0.7, 0.9333];

const rounded = fractions => fractions.map(f => Number(f.toFixed(4)));

test("weekly labels get one tick per day boundary", () => {
  for (const label of [
    "week",
    "Week",
    "weekly",
    "wk",
    "gemini wk",
    "other wk",
    "7d",
    "opus",
    "sonnet",
    "Opus",
    " sonnet ",
    "1 week",
    "sonnet week",
  ]) {
    assert.deepEqual(rounded(tickFractions(label)), WEEKLY, label);
  }
});

test("monthly labels get one tick per week boundary", () => {
  for (const label of ["month", "Month", "monthly", "mth", "30d"]) {
    assert.deepEqual(rounded(tickFractions(label)), MONTHLY, label);
  }
});

test("other quota windows get no ticks", () => {
  for (const label of [
    "5h",
    "day",
    "pro",
    "weekend",
    "biweekly",
    "",
    // A model name inside a longer label is not Claude's weekly window.
    "sonnet 5h",
    "opus daily",
    // Several weeks or months are not one.
    "2 weeks",
    "3 months",
  ]) {
    assert.deepEqual(tickFractions(label), [], label);
  }
});

test("a label naming both windows uses the week ruler", () => {
  assert.deepEqual(rounded(tickFractions("week / month")), WEEKLY);
});

test("a missing label gets no ticks", () => {
  assert.deepEqual(tickFractions(undefined), []);
  assert.deepEqual(tickFractions(null), []);
});

test("every tick stays strictly inside the bar", () => {
  for (const label of ["week", "month"]) {
    const fractions = tickFractions(label);
    assert.ok(fractions.length > 0, label);
    for (const at of fractions) {
      assert.ok(at > 0 && at < 1, `${label}: ${at}`);
    }
    assert.deepEqual([...fractions].sort((a, b) => a - b), fractions, label);
  }
});
