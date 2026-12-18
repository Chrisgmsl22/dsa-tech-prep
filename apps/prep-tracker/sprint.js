"use strict";
/* ============================================================================
 * Prep Tracker — interview sprint (data only)
 * ---------------------------------------------------------------------------
 * The 2026-08 assessment's 39 problems were merged into the
 * PROBLEMS catalog in app.js on 2026-08-21, so they now ride the normal
 * spaced-repetition rotation. See "Merging the sprint back in" in README.md.
 *
 * Active: Nubank MX Industry Coding Assessment, confirmed 2026-12-15.
 * Original practice exercises, not actual assessment questions.
 * 90 minutes, four progressive levels. Planned test: December 22 evening (CDMX).
 *
 * The tab is a CHECKLIST WITH MEMORY, not a second scheduler. Nothing here ever
 * gets a Leitner box or a due date, and nothing here reaches "Due today".
 *
 * ---------------------------------------------------------------------------
 * HOW TO LOAD THE NEXT SPRINT
 *
 * 1. SPRINT_META — the test's shape. Free text, shown in the header strip.
 *
 * 2. SPRINT_GROUPS — one row per chunk of the list:
 *      { g: 1, dir: "arrays", label: "Arrays (1D) Foundations" }
 *    `g` orders the groups. `dir` is the patterns/ folder for a first attempt.
 *    Group numbers are labels, not deadlines. Nothing computes a date.
 *
 * 3. SPRINT — one row per problem:
 *      { g: 5, slug: "rotate-image", title: "Rotate Image",
 *        pri: "essential",                 // essential | stretch | optional
 *        maps: "arrays_and_strings#11" }   // optional: existing catalog twin
 *
 *    `slug` is a stable ID. Without `url`, it must be the LeetCode slug.
 *    Local practice can set `url`, `linkLabel`, and a suggested `file` path.
 *    `pri` is the triage — be honest, a list that does not fit is normal:
 *        essential  do it — core pattern, squarely in scope
 *        stretch    do it if there is time after the essentials
 *        optional   reference only
 *    `maps` points at a PROBLEMS entry ("cat#n") when the catalog already has
 *    the same problem. It drives the ✓ marker and makes the merge mechanical.
 * ========================================================================== */

const SPRINT_META = {
  title: "Nubank MX sprint",
  groupLabel: "Block",
  format: "Industry Coding Assessment · 90 minutes · Python · test Tue Dec 22 evening (CDMX)",
  order: "Start with the current day. Tonight: 15-minute refresh. Thursday includes a short LeetCode review. ICA practice stays primary; Sunday is a 90-minute mock. Optional work is not a second queue.",
};

const SPRINT_GROUPS = [
  { g: 1, dir: "industry_coding", label: "Wed Dec 16 · five fundamentals steps · 15 min" },
  { g: 2, dir: "industry_coding", label: "Thu Dec 17 · one review, ranking and transfers · 75 min" },
  { g: 3, dir: "industry_coding", label: "Fri Dec 18 · ordering drill · 15 min" },
  { g: 4, dir: "industry_coding", label: "Sat Dec 19 · edge-case drill · 15 min" },
  { g: 5, dir: "industry_coding", label: "Sun Dec 20 · unseen progressive mock · 90 min" },
  { g: 6, dir: "industry_coding", label: "Mon Dec 21 · repair one gap and platform practice · 45–60 min" },
  { g: 7, dir: "industry_coding", label: "Tue Dec 22 · warm-up · 10–15 min; test in the evening" },
  { g: 9, dir: "hashmaps_and_sets", label: "Optional extensions and algorithm reference" },
];

const LC = "https://leetcode.com/problems/";

const SPRINT = [
  { g: 1, slug: "ica-account-basics", title: "15-minute fundamentals refresh and visual overview", pri: "essential", url: "practice/ica.html#accounts-1", linkLabel: "Open practice brief", file: "fundamentals/industry_coding/accounts.py" },
  { g: 2, slug: "ica-account-ranking-transfers", title: "Maximum Average Subarray I, ranking and transfers", pri: "essential", url: "practice/ica.html#accounts-2", linkLabel: "Open practice brief", file: "fundamentals/industry_coding/accounts.py" },
  { g: 9, slug: "ica-history-and-task-queue", title: "Optional: account history or task-queue variation", pri: "optional", url: "practice/ica.html#thursday", linkLabel: "Open practice brief", file: "fundamentals/industry_coding/task_queue.py" },
  { g: 3, slug: "ica-ordering-drill", title: "Deterministic sorting and top-k", pri: "essential", url: "practice/ica.html#friday", linkLabel: "Open practice brief", file: "fundamentals/industry_coding/ordering_drill.py" },
  { g: 4, slug: "ica-edge-case-drill", title: "Failed operations and regression tests", pri: "essential", url: "practice/ica.html#saturday", linkLabel: "Open practice brief", file: "fundamentals/industry_coding/test_accounts.py" },
  { g: 5, slug: "ica-file-store-mock", title: "90-minute mock: file store, four levels", pri: "essential", url: "practice/ica.html#mock", linkLabel: "Open mock instructions", file: "fundamentals/industry_coding/file_store_mock.py" },
  { g: 6, slug: "ica-mock-review", title: "Fix the mock's biggest gap; practice CodeSignal", pri: "essential", url: "practice/ica.html#monday", linkLabel: "Open review protocol", file: "fundamentals/industry_coding/mock_review.md" },
  { g: 7, slug: "ica-test-day", title: "Short warm-up and assessment setup", pri: "essential", url: "practice/ica.html#tuesday", linkLabel: "Open test-day plan", file: "fundamentals/industry_coding/test_day_notes.md" },
  { g: 9, slug: "two-sum", title: "Two Sum", pri: "optional", maps: "hashmaps_and_sets#6", review: true },
  { g: 9, slug: "valid-anagram", title: "Valid Anagram", pri: "optional", maps: "hashmaps_and_sets#4" },
  { g: 9, slug: "group-anagrams", title: "Group Anagrams", pri: "optional", maps: "hashmaps_and_sets#8" },
  { g: 9, slug: "merge-sorted-array", title: "Merge Sorted Array", pri: "optional", maps: "two_pointers#8" },
  { g: 9, slug: "move-zeroes", title: "Move Zeroes", pri: "optional", maps: "two_pointers#10", review: true },
  { g: 9, slug: "maximum-average-subarray-i", title: "Maximum Average Subarray I", pri: "optional", maps: "sliding_window#1" },
  { g: 9, slug: "longest-substring-without-repeating-characters", title: "Longest Substring Without Repeating Characters", pri: "optional", maps: "sliding_window#3" },
  { g: 9, slug: "valid-parentheses", title: "Valid Parentheses", pri: "optional", maps: "stacks#2" },
  { g: 9, slug: "binary-search", title: "Binary Search", pri: "optional", maps: "binary_search#1" },
  { g: 9, slug: "product-of-array-except-self", title: "Product of Array Except Self", pri: "optional", maps: "arrays_and_strings#8" },
  { g: 9, slug: "spiral-matrix", title: "Spiral Matrix", pri: "optional", maps: "arrays_and_strings#10" },
  { g: 9, slug: "merge-intervals", title: "Merge Intervals", pri: "optional", maps: "arrays_and_strings#9" },
  { g: 9, slug: "reverse-linked-list", title: "Reverse Linked List", pri: "optional", maps: "linked_lists#2" },
  { g: 9, slug: "maximum-depth-of-binary-tree", title: "Maximum Depth of Binary Tree", pri: "optional", maps: "trees#2" },
  { g: 9, slug: "number-of-islands", title: "Number of Islands", pri: "optional", maps: "graphs#2" },
  { g: 9, slug: "top-k-frequent-elements", title: "Top K Frequent Elements", pri: "optional", maps: "heaps#3" },
];

// Derive each URL from its slug so the prefix is written once, not per row.
for (const s of SPRINT) s.url = s.url || LC + s.slug + "/";

if (typeof module !== "undefined" && module.exports) {
  module.exports = { SPRINT, SPRINT_META, SPRINT_GROUPS };
}
