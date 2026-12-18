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

### Active: Nubank MX Industry Coding Assessment, December 2026

**Confirmed December 15 from the invitation:** Industry Coding Assessment (ICA), 90 minutes,
proctored. Python is allowed. Nubank requires individual work without AI or external tools during
this assessment. CodeSignal's [ICA documentation](https://support.codesignal.com/hc/en-us/articles/19116922232983-What-are-the-Industry-Coding-Assessment-ICA-rules)
describes one project with four progressive levels, each extending the previous behavior.
This replaces the earlier assumption of separate algorithm problems.

**Planned test:** Tuesday, December 22 evening, Mexico City time. Reserve two hours for setup
and the 90-minute test. The CodeSignal email gives December 23, 9:32 a.m. PST as the expiration,
which is December 23, 11:32 a.m. in Mexico City. The seven-day availability window is separate
from the timed test. No actual assessment has been opened or started by the assistant.

The preparation now focuses on dictionaries, lists, sorting with tie-breakers, state changes,
validation, and regression tests. Regression tests check that earlier behavior still works after
a change. Do not spend this week learning advanced DP, graphs, or hand-written sorting.

The [practice brief](practice/ica.html) contains original exercises with explicit contracts,
examples, and collapsible levels. It is served by the tracker at `/practice/ica.html`.
These exercises are not actual Nubank questions or predictions of the domain.

### Remaining plan, revised December 16

The recruiter describes advanced coding, refactoring, maintaining codebases, and software design.
Together with the named ICA invitation, this supports the progressive implementation focus.
The supplied `Industry_Coding_Skills_Evaluation_Framework.pdf` describes broader skill categories
and gives an evolving parcel-routing example on pages 8–11. Its broad skill tables are not a
checklist of technologies or design patterns that every assessment will require. The CodeSignal AI
assistant's study advice is guidance, not an official task specification.

**Current state:** the local account-store file is still a blank scaffold and no local account tests
exist yet. Do not presume Tuesday's practice was completed. Start from today's block; there is no
catch-up quota. The existing Two Sum completion stays recorded.

| Date (CDMX) | Budget | Work and output |
| --- | --- | --- |
| Wed Dec 16 | 15 min | Five three-minute fundamentals steps in the visual plan |
| Thu Dec 17 | 75 min | 15 min Maximum Average Subarray I; 60 min ranking, transfers, and regression checks |
| Fri Dec 18 | 15 min | Sorting with ties, empty input, k out of range |
| Sat Dec 19 | 15 min | Tests for failure without mutation, exact balances, and independent instances |
| Sun Dec 20 | 90 min | Blank-file mock in a new domain; reveal levels in order |
| Mon Dec 21 | 45–60 min | Fix one observed mock gap; 15–20 min in CodeSignal practice |
| Tue Dec 22 | 10–15 min + test | Brief warm-up; assessment in the evening |

This is about 4.5–5 hours of preparation, plus the assessment. LeetCode has Thursday’s 15-minute
slot and Friday’s fundamentals drill; the main practice is implementation. Keep these inside the
budget. The remaining algorithm list is optional reference, not another queue to finish.

**Refresh:** instance attributes and methods, `self`, dictionaries, sets, lists, return values,
`None` versus zero, sorting keys, and small tests. Know the rough cost of lookup, traversal,
and sorting. Use a simple class and helper functions when duplication appears. Do not allocate a
study day to Strategy, Factory, Builder, or Decorator; no evidence establishes these as required.
Use an abstraction only when the current requirement benefits from it. System design, frameworks,
HTTP servers, databases, and infrastructure are outside these practice exercises.

**Practice loop:** read the level; write down inputs, outputs, ordering, and failure behavior;
implement the smallest complete version; check examples and edge cases; reveal the next level;
identify which earlier contracts must stay unchanged; make a focused refactor if needed; rerun
earlier tests. A refactor changes code organization while preserving its behavior.

**Tonight, 15 minutes only:** use [the visual plan](practice/ica-visual-plan.html), five steps
of three minutes each. It also illustrates four training levels and the remaining schedule.
Start account level 1 on Thursday, before ranking and transfers; cover fewer extensions if needed. No failed session creates extra hours. Friday/Saturday drills may be omitted if needed.

Account history and the task-queue variation are now optional extensions. The Sunday mock still
uses four levels in a different domain. Do not read it beforehand. Mark the mock session complete
with the highest validated level in its note; this does not imply that every level passed.
Monday fixes one observed gap instead of adding a second mock or a new topic.

The Sprint tab has seven dated preparation blocks and an optional-reference group. The former
16 algorithms and the optional extension retain their original IDs, preserving statuses and notes.
Local briefs link directly from the rows. Sprint completion does not change regular catalog grades.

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

`slug` is a stable ID used in the saved progress key. Without an explicit `url`, it must be a
LeetCode slug and the URL is derived from it. `maps` points at a matching `PROBLEMS` entry when
one exists. Original practice tasks can specify `url`, `linkLabel`, and `file` instead. Optional `review: true` sends a reattempt to `reps/` when existing code has a stale
catalog flag. It does not mark the catalog solved or alter progress.

**Be honest with `pri`.** A list that does not fit is the normal case, and the tag is what you cut:
`essential` = do it, `stretch` = if time remains, `optional` = reference only. Skipping an
optional is the plan working.

An explicit `file` takes precedence for original practice tasks. Otherwise first attempts go in
`patterns/<category>/<problem>.py`. Reviews of solved catalog problems,
or rows with `review: true`, go in `reps/YYYY-MM-DD_problem-slug.py` using the browser's local
date. Each row prints the suggested path. Never overwrite an earlier attempt; add a suffix if
you repeat the same problem on the same date.

### Merging a finished sprint back in

Once the test is done, fold the keepers into the catalog so they join the review rotation. For each:

1. Original implementation tasks stay in `fundamentals/industry_coding/`; do not merge them into
   the LeetCode catalog. For algorithm problems, **run the solution first** — only mark a problem solved if it actually passes. The file is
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
