"use strict";
/* ============================================================================
 * Prep Tracker — interview sprint (data only)
 * ---------------------------------------------------------------------------
 * The 2026-08 assessment's 39 problems were merged into the
 * PROBLEMS catalog in app.js on 2026-08-21, so they now ride the normal
 * spaced-repetition rotation. See "Merging the sprint back in" in README.md.
 *
 * Active: Nubank MX preparation, 2026-12-14. This is a curated practice list,
 * not a prediction of Nubank questions. Assessment format is unconfirmed.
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
 *    `slug` must be the LeetCode slug; the URL is derived from it below.
 *    `pri` is the triage — be honest, a list that does not fit is normal:
 *        essential  do it — core pattern, squarely in scope
 *        stretch    do it if there is time after the essentials
 *        optional   reference only
 *    `maps` points at a PROBLEMS entry ("cat#n") when the catalog already has
 *    the same problem. It drives the ✓ marker and makes the merge mechanical.
 * ========================================================================== */

const SPRINT_META = {
  title: "Nubank MX sprint",
  groupLabel: "Session",
  format: "10 essentials + 6 stretch · Python · assessment format pending",
  order: "Start with Two Sum. Work top to bottom; skip stretch until essentials are covered. See README section 7 for the mock and progressive drill.",
};

const SPRINT_GROUPS = [
  { g: 1, dir: "hashmaps_and_sets", label: "Lookup and counting" },
  { g: 2, dir: "two_pointers", label: "In-place array updates" },
  { g: 3, dir: "sliding_window", label: "Fixed and variable windows" },
  { g: 4, dir: "stacks", label: "Stacks and binary search" },
  { g: 5, dir: "arrays_and_strings", label: "Prefix products and matrix traversal" },
  { g: 6, dir: "arrays_and_strings", label: "Sorting and intervals" },
  { g: 7, dir: "graphs", label: "Stretch: other structures" },
];

const LC = "https://leetcode.com/problems/";

const SPRINT = [
  { g: 1, slug: "two-sum", title: "Two Sum", pri: "essential", maps: "hashmaps_and_sets#6", review: true },
  { g: 1, slug: "valid-anagram", title: "Valid Anagram", pri: "essential", maps: "hashmaps_and_sets#4" },
  { g: 1, slug: "group-anagrams", title: "Group Anagrams", pri: "stretch", maps: "hashmaps_and_sets#8" },
  { g: 2, slug: "merge-sorted-array", title: "Merge Sorted Array", pri: "essential", maps: "two_pointers#8" },
  { g: 2, slug: "move-zeroes", title: "Move Zeroes", pri: "stretch", maps: "two_pointers#10", review: true },
  { g: 3, slug: "maximum-average-subarray-i", title: "Maximum Average Subarray I", pri: "essential", maps: "sliding_window#1" },
  { g: 3, slug: "longest-substring-without-repeating-characters", title: "Longest Substring Without Repeating Characters", pri: "essential", maps: "sliding_window#3" },
  { g: 4, slug: "valid-parentheses", title: "Valid Parentheses", pri: "essential", maps: "stacks#2" },
  { g: 4, slug: "binary-search", title: "Binary Search", pri: "essential", maps: "binary_search#1" },
  { g: 5, slug: "product-of-array-except-self", title: "Product of Array Except Self", pri: "essential", maps: "arrays_and_strings#8" },
  { g: 5, slug: "spiral-matrix", title: "Spiral Matrix", pri: "essential", maps: "arrays_and_strings#10" },
  { g: 6, slug: "merge-intervals", title: "Merge Intervals", pri: "essential", maps: "arrays_and_strings#9" },
  { g: 7, slug: "reverse-linked-list", title: "Reverse Linked List", pri: "stretch", maps: "linked_lists#2" },
  { g: 7, slug: "maximum-depth-of-binary-tree", title: "Maximum Depth of Binary Tree", pri: "stretch", maps: "trees#2" },
  { g: 7, slug: "number-of-islands", title: "Number of Islands", pri: "stretch", maps: "graphs#2" },
  { g: 7, slug: "top-k-frequent-elements", title: "Top K Frequent Elements", pri: "stretch", maps: "heaps#3" },
];

// Derive each URL from its slug so the prefix is written once, not per row.
for (const s of SPRINT) s.url = LC + s.slug + "/";

if (typeof module !== "undefined" && module.exports) {
  module.exports = { SPRINT, SPRINT_META, SPRINT_GROUPS };
}
