// Ruler marks for the quota bars: a tick at every day boundary in a week and
// every week boundary in a month. Positions are fractions of the track height
// measured from the bottom, where a quota resets. A month is treated as thirty
// days, so its top week is a short one.
//
// This file is a plain script for the popover (global `tickFractions`) and a
// CommonJS module for `node --test` (see tick-marks.test.js).
function tickFractions(label) {
  const text = String(label ?? "").toLowerCase().trim();
  const words = new Set(text.split(/[^a-z0-9]+/).filter(Boolean));
  // Labels are the only window information the popover gets.
  const week = ["week", "weeks", "weekly", "wk", "7d"];
  const month = ["month", "months", "monthly", "mth", "30d"];
  // Claude's per-model windows are weekly but are labelled by model alone.
  // Only the whole label counts, so a custom "sonnet 5h" is not a week.
  const weekLabels = ["opus", "sonnet"];
  // "2 weeks", "3 months": a span of several is not one week or one month.
  const several = /\b(\d+)\s*(weeks?|wks?|months?|mths?)\b/.exec(text);
  if (several && Number(several[1]) !== 1) return [];
  if (weekLabels.includes(text) || week.some(word => words.has(word))) {
    return [1, 2, 3, 4, 5, 6].map(day => day / 7);
  }
  if (month.some(word => words.has(word))) {
    return [7, 14, 21, 28].map(day => day / 30);
  }
  return [];
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { tickFractions };
}
