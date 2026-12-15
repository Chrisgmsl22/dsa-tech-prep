# Prep Tracker

A self-contained spaced-repetition tracker built on the [AlgoMap](https://algomap.io/roadmap)
roadmap, now **129 problems** (the original 100 plus 29 folded in from the 2026-08 interview
sprint). It runs on two evidence-backed learning techniques:

- **Active recall** — you solve each problem *blind*, from scratch. The struggle to retrieve
  is what builds the memory. Re-reading solutions feels productive but barely sticks.
- **Spaced repetition** — you revisit each problem at *growing* intervals, timed to hit right
  before you'd forget it. Each successful recall pushes the memory deeper (Ebbinghaus curve).

The goal is a **mix**: keep your already-solved problems sharp (retention) while dripping in
new ones (growth), at a sustainable ~30–60 min/day.

**The rules live in [`PRACTICE.md`](../../PRACTICE.md)**: rep types, how to grade, the boxes, and
the order of new problems. This file covers how the app implements them.

---

## 1. How to start it

**Recommended — run the server** (so the repo is your source of truth):

```bash
python3 apps/prep-tracker/server.py        # then open http://localhost:8000/
# custom port:  PORT=8137 python3 apps/prep-tracker/server.py
```

The server serves the app **and** saves your progress to `apps/prep-tracker/progress.json` in this
repo. Commit that file and your progress follows you to any machine via `git pull`. No build
step, no `npm install`, no dependencies — just Python 3.

**Offline fallback** — you can also open the file directly:

```bash
open apps/prep-tracker/index.html          # macOS
```

Opened this way (no server), progress saves only to the browser's `localStorage` and is **not**
written to the repo. The footer tells you which mode you're in (✓ repo file vs ⚠ offline).

**Running against test data** — point `PREP_PROGRESS` at a throwaway file to poke at the app
without touching your real history:

```bash
echo '{}' > /tmp/fixture.json
PREP_PROGRESS=/tmp/fixture.json PORT=8137 python3 apps/prep-tracker/server.py
```

Use a different port as well as a different file. `localStorage` is scoped per origin, so
`localhost:8137` gets its own mirror too and the sandbox is fully isolated from `localhost:8000`.
An empty `{}` fixture will seed itself from the catalog on first load, exactly like a fresh start.

### Running the tests

```bash
cd apps/prep-tracker && node --test               # selection logic: window, boxes, new-problem order
.venv/bin/python -m pytest apps/prep-tracker      # grade.py, plus the server safety script
python3 apps/prep-tracker/server_test.py          # persistence safety on its own (26 cases)
```

No install step for the app — Node's built-in test runner and the Python stdlib; pytest comes from
the repo's `.venv`. The Python tests point throwaway servers at temp files on OS-assigned ports, so
they never touch your real progress or a tracker running on :8000.

---

## 2. The daily loop (how to use it)

The **Today** tab opens with a headline that sums up what is left (for example *Two reps left,
one new problem.*), the stat strip, and three steps in order:

1. **Quick rep.** Run `/quick-rep` in Claude Code (10 min). The step ticks itself once a
   quick-rep grade lands today (see `grade.py` below). On a rough day this alone is a win.
2. **Reps.** The 3-problem window. Weak buckets (red/amber) sort to the top. Solve each one
   **blind**, then click it and grade. The row shows **no category** until you grade it, and
   the file path hides too: spotting the pattern is part of the rep. The window shrinks as you
   grade and does not refill: at 0 the step reads **Reps done for today**, and **show all**
   has more if you want them. New problems and quick reps do not use up the 3.
3. **New problem.** The next one in the PRACTICE.md order, with a weekly counter
   (`this week N/2`). This card shows the category: a first attempt studies the pattern
   first. At 2 it stays visible as a **stretch**; at 3 the step says **week done** and
   shows no problem. The quota is weekly, so a missed day moves nothing.

**Grading.** Click a problem and press one of the four buttons. Each sub-label is the
PRACTICE.md "How to grade" check: the new-problem checks for a problem at box 0 (never
attempted), the full-rep checks for everything else, triage included. Each ends with the
real next interval for that problem (Fast on a box 4 problem says `+45d`).

**Graded it wrong?** The panel stays open after a grade so you can change it. A re-grade on the
same day starts from the entry as it was before the day's first grade, so clicking Fast twice
climbs once. That earlier entry is stored in the entry as `prev`, so this also holds after a
reload and after a `grade.py` write.

| Box | Reached by | Next review |
| --- | --- | --- |
| 1 | 🔴 **Failed** | +1 day |
| 2 | 🟡 **Slow** | +3 days |
| 3 | 🟢 **Clean** | +7 days |
| 4 | 🔵 **Fast** from box 0 to 3 | +21 days |
| 5 | **Fast** from box 4 | +45 days |
| 6 | **Fast** from box 5 | +120 days |

Fast climbs one box at a time; any other grade sets that grade's box, so a miss drops the
problem down. A quick rep can hold box 6 but never earn it: it lands on box 5 instead.

Your saved trigger sentence appears whenever you open a problem, including before grading.
**Write or update it after each grade** — e.g. *"sorted array + find a pair → two pointers
from both ends."* It saves automatically.

**Done today** keeps every problem graded today on screen, with its category.

### Recording a quick rep: `grade.py`

```bash
python3 apps/prep-tracker/grade.py two_pointers#3 pass          # or: fail
python3 apps/prep-tracker/grade.py stacks#1 pass --date 2026-10-12
```

- `fail` → Failed (box 1). `pass` on a triage problem (box 2, never graded) → Clean (box 3).
  `pass` on box 4 and up → Fast as a quick rep (box 5 at most). Any other `pass` → Clean.
- It writes `kind: "quick"`, adds 1 to `attempts`, sets `last` and `due`, keeps the trigger, and
  never writes `started`: a quick rep is always a rep, never a new problem. Like the app, it
  stores `prev` on the day's first grade and starts a same-day grade from it. It prints one
  line: `key: box 4 → 5, next due …`.
- **Write path.** When the server answers on `localhost:${PORT:-8000}`, the grade goes through
  it with the same `If-Match` check the app uses (one retry after a `409`). Only when nothing
  listens does it write `$PREP_PROGRESS` (default `progress.json`) directly, with the same
  temp-file-and-rename as the server. An open tab picks the change up when you return to it.
- An unknown key exits with code 2. A file or server it cannot read exits with code 1 and
  writes nothing.

Every grade, from the app or `grade.py`, records `kind` (`new`, `full`, or `quick`). Only an app
grade from box 0 records `started`, so the 23 triage problems (box 2, never graded) and older
entries count as reps, not new problems. Older entries without these fields keep working.
Re-grading today's quick rep in the app corrects it: it stays `quick`, so it cannot earn box 6,
uses none of the 3 reps, and step 1 keeps its tick.

---

## 3. The tabs

- **Today** — the three steps above. The badge counts the reps still to do in today's window
  (0 to 3), the same rows the window shows, not the backlog. **show all** lists the whole backlog.
- **New** — the ~68 problems you haven't started yet, grouped by category in the PRACTICE.md
  order, so the first ungraded row is the one Today offers next. Grading one pulls it into the rotation.
- **All** — all 129 problems, each with a 6-cell box meter and its next-review date.
- **Sprint** — a one-off problem list for a specific interview (see section 7). Empty between
  interviews, and separate from everything above.
- **How it works** — an in-app summary of everything here.

Use the **category chips** under the stat strip to filter any view down to one category (handy
for a focused "just drill Two Pointers today" session). A ★ marks a core (tier 1) category.

The look is the "Notebook" design: light paper, IBM Plex Sans and IBM Plex Mono. The fonts are
IBM Plex under the SIL Open Font License, served from `fonts/`, so the app makes no font request
to the internet.

---

## 4. The stat strip

Across the top:

- **New this week** — `N/2`, with `· M reps` under it, Monday to Sunday. N counts
  problems whose `started` date is this week; M counts the other problems graded this week. It
  replaces the old due count on purpose: the week is the unit, not the pile.
- **Solved** — how many of the 129 have a solution file in `patterns/` (60 as of the
  2026-08 sprint merge).
- **Core solved** — your coverage of the 4 core categories (the interview bread-and-butter).
- **Box 4 and up** — problems you've graded **Fast** at least once and not missed since.

---

## 5. Where your progress lives

- **With the server (recommended):** progress is written to `apps/prep-tracker/progress.json`, a
  committed file. This is the **source of truth** — commit it and `git pull` on any machine to
  resume. localStorage is kept as a local cache/mirror.
- **Offline (`file://`):** progress lives only in the browser's `localStorage` (key `srt.v1`),
  per-browser and per-machine, and is **not** written to the repo.
- **Export progress** downloads a JSON backup (handy regardless of mode).
- **Reset all** wipes every box, due date, and trigger note (with a confirm), then re-seeds the
  solved problems and their staggered due dates. It deliberately **keeps** the Sprint checklist.

### How writes are protected

A 2026-08-21 review found several ways a page load could silently destroy history. The rules below
are the fix. The governing principle: **when the stored data is in doubt, the app stops writing.**

- **An empty or unparseable `progress.json` is an error, not "no progress yet."** The server answers
  `409` and the app shows a red panel naming the file and the `git checkout` that restores it. It used
  to report an empty file as `{}`, which made the app seed from scratch and immediately save over it —
  measured at 63 entries with 15 notes becoming 60 with none, in one page load.
- **Every write is revision-checked.** `GET /api/progress` returns an `ETag`; the app echoes it as
  `If-Match` on save. If the file changed underneath (another tab, another machine, a `git pull`), the
  server answers `409` and the app halts rather than reverting the newer work.
- **Writes only come from this origin, as JSON.** A `text/plain` POST is a CORS-simple request, so
  without this check any page open in the browser could erase the file with one `fetch()`.
- **A reachable server that answers badly is not "offline."** Those were conflated, so a file with
  merge-conflict markers told you to run `server.py` while it was already running — and a whole day of
  grades went into a mirror that server mode never read back.
- **The localStorage mirror is now read on load.** If this browser holds entries the file lacks, or
  graded something more recently, the app halts and offers **Merge** (keep the newer of each) or
  **Discard**. Previously the mirror was written on every save and never read, so the first save
  after a server restart destroyed the only remaining copy.
- **A refused localStorage write is surfaced**, not swallowed. Offline, that mirror is the only store.
- **A tab reloads on focus.** When the tab becomes visible again and the file's revision moved
  (`grade.py`, a `git pull`), the app takes the new file, but only if it has no save of its own
  pending or in flight. If it has one, the next save gets the usual `409` and the halt panel.

**After pulling these changes, restart the server and reload the page.** The client and server now
speak a protocol the older versions do not: an old page against the new server gets `428` on every
save, and a new page against the old server never sees an `ETag`.

A 404 on `/api/progress` still means offline mode, so serving the directory with
`python3 -m http.server` keeps working, exactly like `file://`.

---

## 6. Keeping it in sync with the repo

The solved/unsolved state and repo file paths live in the `PROBLEMS` array near the top of
`app.js`. When you solve a new problem and add its file under `patterns/`:

```js
// change this:
{ cat: "hashmaps_and_sets", n: 6, title: "Two Sum", s: false },
// to this:
{ cat: "hashmaps_and_sets", n: 6, title: "Two Sum", s: true, f: "patterns/hashmaps_and_sets/two_sum.py" },
```

On the next load, the app seeds that newly-solved problem into the review rotation automatically
(the seeding step is idempotent — it only touches problems it hasn't seen before).

---

## 7. The Sprint tab

A second track for **one specific interview**: the one-off problem list that arrives with a take-home
plan, a screen's prep sheet, or a recruiter's topic list. It sits beside the rotation and does not
interact with it.

It is a **checklist with memory, not a second scheduler**:

- No Leitner box, no due date, **no calendar**. Day names are labels for chunks of the list, not
  deadlines — nothing turns red and falling a day behind costs nothing.
- Nothing in the Sprint tab can ever appear on **Today**.
- Mark each problem **Done**, **Stuck**, or **Skipped**. Clicking the active status clears it.
- The trigger-sentence field works exactly as it does in the review flow, and it survives the
  merge below.
- **Reset all** deliberately *keeps* the sprint. Wiping Leitner state is recoverable; wiping a
  mid-flight sprint days before a real test is not.

### Active: Nubank MX, December 2026

Loaded on December 14. The recruiter has not confirmed the format, duration, or deadline.
The working assumption is separate algorithm problems, based on the student's previous bank
assessment. This is a curated practice list, not a Nubank question bank.

The catalog has 129 problems with 61 solved flags. Source files show additional practice beyond
those flags, including Two Sum and Move Zeroes. Recent work includes Number of Islands and Course
Schedule in October/November. A file's presence is evidence of practice, not proof of acceptance.
Do not open old solutions before a blind attempt.

**During this interview sprint, prioritize this queue in the usual study budget.** It temporarily
replaces the normal new-problem order and evening learning blocks. Do not add the entire Today
backlog on top. Saturday stays off. Sessions are ordered chunks, not seven consecutive days.
Work through essentials first, even when a stretch problem appears in an earlier session.

| Session | Essential exercises, in order | Stretch only after essentials |
| --- | --- | --- |
| 1 | Two Sum (Easy), Valid Anagram (Easy) | Group Anagrams (Medium) |
| 2 | Merge Sorted Array (Easy) | Move Zeroes (Easy) |
| 3 | Maximum Average Subarray I (Easy), Longest Substring Without Repeating Characters (Medium) | |
| 4 | Valid Parentheses (Easy), Binary Search (Easy) | |
| 5 | Product of Array Except Self (Medium), Spiral Matrix (Medium) | |
| 6 | Merge Intervals (Medium, first attempt) | |
| 7 | No extra essentials | Reverse Linked List (Easy), Maximum Depth of Binary Tree (Easy), Number of Islands (Medium), Top K Frequent Elements (Medium) |

This emphasizes arrays, strings, dictionary/set lookup and counting, two pointers, windows,
stacks, binary search, prefix products, matrix bounds, and built-in sorting of intervals.
Trees, linked lists, graph traversal, and heaps are stretch coverage because they compete with
refreshing the core. Defer advanced DP, backtracking, shortest paths, and hand-written sorting
until the invitation gives a reason to change priorities.

**Tonight:** Two Sum, blind, in `reps/2026-12-14_two-sum.py`. Aim for 15 minutes; the full-rep
cap remains 35 minutes under `PRACTICE.md`. Submit on LeetCode, then mark Done or Stuck in Sprint.
If there is time in the same study window, continue with Valid Anagram. Do not mark either done
before validating it. Sprint status does not update the regular catalog grade.

**After that:** spend about 45 minutes per study session, up to the existing 85-minute full-day
budget when available. A first attempt has a 60-minute cap: at 20 minutes without an approach,
ask for the pattern name; by 50–60 minutes, read, close, and reimplement from memory if needed.
For reviews, use the 35-minute cap. A Stuck item is the next session's first retry, from memory.
Record time, hints, failed submissions, and one useful edge case in the note.

**Before the real assessment:** use CodeSignal's practice area to learn its editor and test
runner. For a provisional 3-question, 60-minute rehearsal, use Valid Anagram, Binary Search,
and Longest Substring Without Repeating Characters in one sitting. Allow 5 minutes to read,
45 to solve in your chosen order, and 10 to test. These are repeats, so this measures execution
and pacing, not readiness for unseen questions. Replace the format and timing once the invitation
arrives. Check its expiration, actual timed duration, allowed languages, and rules before starting.
The reported seven-day window is not yet a confirmed deadline or the timed test duration.

**Only if the invitation confirms progressive levels:** replace that rehearsal with this original
45-minute implementation drill. It is practice, not an alleged Nubank question:

1. Build an in-memory account store: `create(account_id) -> bool`,
   `deposit(account_id, amount) -> int | None`, and `transfer(source, target, amount) -> bool`.
   Balances start at zero. IDs are strings; amounts are positive integer cents. Duplicate creates,
   unknown IDs, nonpositive amounts, self-transfers, and insufficient funds fail without mutation.
2. Add `top_outgoing(k) -> list[str]`: order accounts by total successfully transferred-out cents,
   descending, with account ID ascending to break ties. Include zero-outgoing accounts if needed;
   return up to k IDs, or an empty list when k is nonpositive. Deposits and failed transfers do not
   count toward outgoing totals.
3. Add `history(account_id) -> list[tuple[str, int]]`: return a copy of that account's successful
   money operations in call order, using `deposit`, `transfer_out`, or `transfer_in` and positive
   amounts. Unknown accounts return an empty list. Earlier methods must keep passing their tests.

Write tests and implementation yourself. Start with duplicate creation, unknown IDs, failure
without partial mutation, equal ranking totals, and preserving earlier behavior after extensions.

Format references: CodeSignal's [GCA structure](https://support.codesignal.com/hc/en-us/articles/360040370853-What-should-I-expect-when-I-take-the-General-Coding-Assessment-GCA-and-how-is-it-structured)
describes 4 questions in 70 minutes; its [ICA rules](https://support.codesignal.com/hc/en-us/articles/19116922232983-What-are-the-Industry-Coding-Assessment-ICA-rules)
describe one project with 4 progressive levels and up to 90 minutes. Neither establishes the
format of this Nubank invitation.

### Loading the next sprint

Edit `apps/prep-tracker/sprint.js` and reload. Nothing else changes.

1. `SPRINT_META` — `{ format, order }`. Free text for the header strip. Optional `title` names
   the interview and `groupLabel` replaces the default "Day" heading with, for example, "Session".
2. `SPRINT_GROUPS` — one row per chunk: `{ g: 1, dir: "arrays", label: "Arrays (1D) Foundations" }`.
   `g` orders the groups and renders as the day number. `dir` names the group's topic and is
   used to guess a `patterns/` folder when a problem has no catalog twin.
3. `SPRINT` — one row per problem:

```js
{ g: 5, slug: "rotate-image", title: "Rotate Image",
  pri: "essential",                 // essential | stretch | optional
  maps: "arrays_and_strings#11" }   // optional: existing catalog twin
```

`slug` must be the LeetCode slug — the URL is derived from it. `maps` points at a `PROBLEMS`
entry when the catalog already has the same problem; it drives the ✓ marker and makes the merge
mechanical. Optional `review: true` sends a reattempt to `reps/` when existing code has a stale
catalog flag. It does not mark the catalog solved or alter progress.

**Be honest with `pri`.** A list that does not fit is the normal case, and the tag is what you cut:
`essential` = do it, `stretch` = if time remains, `optional` = reference only. Skipping an
optional is the plan working.

First attempts go in `patterns/<category>/<problem>.py`. Reviews of solved catalog problems,
or rows with `review: true`, go in `reps/YYYY-MM-DD_problem-slug.py` using the browser's local
date. Each row prints the suggested path. Never overwrite an earlier attempt; add a suffix if
you repeat the same problem on the same date.

### Merging a finished sprint back in

Once the test is done, fold the keepers into the catalog so they join the review rotation. For each:

1. **Run the solution first** — only mark a problem solved if it actually passes. The file is
   already in `patterns/`, so there is nothing to move.
2. If it has a `maps` twin, flip that `PROBLEMS` entry to `s: true` and set its `f` path.
   Otherwise add a new `PROBLEMS` entry with the next free `n` for its category.
3. Carry the note across: `progress.json`'s `"sprint#<slug>".trigger` → the new `"cat#n".trigger`.
   Map the status to a box — `stuck` → box 1 (returns tomorrow), `done` → box 2 unless you know it
   was clean.
4. Delete the `sprint#` keys you merged, so no note lives in two places.
5. For a category the catalog lacks, add it to `CAT_META` and `CAT_ORDER` in `app.js`, and to
   `TIERS` in `selection.js`. Then bump `CATEGORY_COUNT` in `selection.test.js` — the test guards
   against a category silently falling back to tier 3.
6. Empty the three `sprint.js` constants so the tab is ready for the next one.

The seeding step then pulls each newly-solved problem into the rotation on the next load.

### Worked example — the 2026-08 merge

The first sprint held 39 problems across 9 days. On 2026-08-21 all 39 were merged:

- **10 already existed** in the catalog as `maps` twins, so they needed no new entry.
- **29 were new**, taking the roadmap from 100 to **129 problems**.
- Two new categories were added, `greedy` (Greedy & Intervals) and `sorting`, both in tier 3.
  `CATEGORY_COUNT` went from 12 to 14.
- **3 solutions** moved into `patterns/` after passing 15 test cases; **4 statuses and notes**
  became Leitner entries; the 4 `sprint#` keys were deleted.
