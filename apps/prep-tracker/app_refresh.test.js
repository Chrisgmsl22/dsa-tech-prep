"use strict";
/* Reload-on-focus against the real app.js persistence code. app.js is a
 * browser script, so it runs here in a vm with a stub DOM and a stub fetch
 * that plays the server. No network, no real progress file. */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const tick = () => new Promise((r) => setTimeout(r, 0));
async function settle() { for (let i = 0; i < 20; i++) await tick(); }

function element() {
  return {
    innerHTML: "", textContent: "", style: {}, className: "",
    classList: { toggle() {} },
    addEventListener() {}, querySelector: () => null, querySelectorAll: () => [],
  };
}

/* A fake server.py: ETag revisions, If-Match on POST, and a switch to make it
 * unreachable. `outsideWrite` is grade.py writing the file behind the tab. */
function fakeServer(data) {
  const server = { data, etag: "r1", down: false, rev: 1 };
  server.outsideWrite = (key, entry) => {
    server.data = { ...server.data, [key]: entry };
    server.etag = "r" + ++server.rev;
  };
  server.fetch = async (url, opts) => {
    if (server.down) throw new TypeError("Failed to fetch");
    const headers = (etag) => ({ get: (h) => (h === "ETag" ? etag : null) });
    if (opts && opts.method === "POST") {
      if (opts.headers["If-Match"] !== server.etag) {
        return { ok: false, status: 409, headers: headers(server.etag), json: async () => ({}) };
      }
      server.data = JSON.parse(opts.body);
      server.etag = "r" + ++server.rev;
      return { ok: true, status: 204, headers: headers(server.etag) };
    }
    const snapshot = JSON.parse(JSON.stringify(server.data));
    return { ok: true, status: 200, headers: headers(server.etag), json: async () => snapshot };
  };
  return server;
}

async function loadApp(server, { emptySprint = false } = {}) {
  const els = {};
  const store = {};
  const ctx = vm.createContext({
    console, setTimeout, clearTimeout, URL, Blob,
    fetch: (...a) => server.fetch(...a),
    window: { addEventListener() {} },
    document: {
      visibilityState: "visible",
      getElementById: (id) => (els[id] ||= element()),
      querySelector: () => null, querySelectorAll: () => [], addEventListener() {},
      createElement: element, body: { appendChild() {} },
    },
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
    },
  });
  for (const f of ["selection.js", "sprint.js", "app.js"]) {
    const source = emptySprint && f === "sprint.js"
      ? "const SPRINT = []; const SPRINT_META = {}; const SPRINT_GROUPS = [];"
      : fs.readFileSync(path.join(__dirname, f), "utf8");
    vm.runInContext(source, ctx, { filename: f });
  }
  await settle();
  return { run: (code) => vm.runInContext(code, ctx), store };
}

const seed = () => ({
  "stacks#1": { box: 3, due: "2026-01-01", last: "2026-01-01", attempts: 2, trigger: "" },
});
const quickEntry = { box: 5, due: "2027-01-01", last: "2026-10-12", attempts: 3, trigger: "", kind: "quick" };

test("a refresh replaces STATE and the mirror when the tab has nothing unsaved", async () => {
  const server = fakeServer(seed());
  const app = await loadApp(server);
  assert.strictEqual(app.run("SERVER_MODE && !isHalted()"), true);

  server.outsideWrite("stacks#2", quickEntry);
  await app.run("refreshIfChanged()");

  assert.strictEqual(app.run('STATE["stacks#2"].kind'), "quick");
  assert.strictEqual(app.run("REVISION"), server.etag);
  assert.strictEqual(app.run("isHalted()"), false);
  const mirror = JSON.parse(app.store["srt.v1"]);
  assert.strictEqual(mirror.state["stacks#2"].kind, "quick", "the mirror follows the refresh");
});

test("a failed save blocks the refresh, so the grade survives and the next save halts", async () => {
  const server = fakeServer(seed());
  const app = await loadApp(server);
  const revBefore = app.run("REVISION");

  server.down = true;
  app.run('gradeProblem("stacks#1", 4)');            // the POST fails: server down
  await settle();
  const graded = app.run('JSON.stringify(STATE["stacks#1"])');
  assert.strictEqual(app.run("hasUnsaved()"), true);

  server.down = false;
  server.outsideWrite("stacks#2", quickEntry);       // grade.py moved the ETag meanwhile
  await app.run("refreshIfChanged()");

  assert.strictEqual(app.run('JSON.stringify(STATE["stacks#1"])'), graded, "the grade is kept");
  assert.strictEqual(app.run("REVISION"), revBefore, "the refresh did not adopt the file");
  assert.strictEqual(app.run("isHalted()"), false, "the refresh itself never halts");

  app.run("saveState({ immediate: true })");         // any next save
  await settle();
  assert.strictEqual(app.run("HALT && HALT.title"), "This tab is out of date");
  assert.strictEqual(server.data["stacks#1"].box, 3, "the file was not overwritten");
});

test("a successful save clears the unsaved state", async () => {
  const server = fakeServer(seed());
  const app = await loadApp(server);
  app.run('gradeProblem("stacks#1", 3)');
  await settle();
  assert.strictEqual(app.run("hasUnsaved()"), false);
  assert.strictEqual(server.data["stacks#1"].attempts, 3);
});

// The rep rows in today's window; the new-problem card is not one of them.
const windowRows = (app) =>
  (app.run("listEl.innerHTML").match(/class="row row--rep/g) || []).length;

test("the window shrinks as reps are graded, and the badge equals the rows shown", async () => {
  const server = fakeServer(seed());
  const app = await loadApp(server);
  app.run("render()");
  for (let left = 3; left >= 0; left--) {
    assert.strictEqual(windowRows(app), left, `rows with ${left} left`);
    assert.strictEqual(String(app.run("dueBadge.textContent")), String(left), `badge with ${left} left`);
    if (left) app.run("gradeProblem(todayWindow()[0].key, 3)");
  }
  assert.match(app.run("listEl.innerHTML"), /Reps done for today/);
  assert.match(app.run("listEl.innerHTML"), /id="windowToggle">show all/);
  assert.doesNotMatch(app.run("listEl.innerHTML"), /Nothing due today/);
});

test("a Fast re-grade after a grade.py quick rep gives box 5, before and after a reload", async () => {
  const server = fakeServer(seed());
  const app = await loadApp(server);
  const today = app.run("todayISO()");
  const prev = { box: 4, due: "2026-01-01", last: "2025-12-01", attempts: 2 };
  server.outsideWrite("stacks#2", { box: 5, due: "2099-01-01", last: today, attempts: 3, trigger: "", kind: "quick", prev });
  await app.run("refreshIfChanged()");

  app.run('gradeProblem("stacks#2", 4)');
  await settle();
  const first = server.data["stacks#2"];
  assert.deepStrictEqual([first.box, first.attempts, first.prev], [5, 3, prev]);

  const reloaded = await loadApp(server);
  assert.match(reloaded.run('panelHTML(PROBLEMS.find((p) => id(p) === "stacks#2"), STATE["stacks#2"], false)'), /data-grade="4"[^>]*>Fast[^+]*\+45d/);
  reloaded.run('gradeProblem("stacks#2", 4)');
  await settle();
  assert.deepStrictEqual(server.data["stacks#2"], first, "a reload changes nothing");
});

test("correcting today's quick rep from box 5 keeps it quick: box 5, no rep slot, tick stays", async () => {
  const server = fakeServer(seed());
  const app = await loadApp(server);
  const today = app.run("todayISO()");
  const prev = { box: 5, due: "2026-01-01", last: "2025-11-01", attempts: 3, kind: "full" };
  server.outsideWrite("stacks#2", { box: 5, due: "2099-01-01", last: today, attempts: 4, trigger: "", kind: "quick", prev });
  await app.run("refreshIfChanged()");
  app.run("render()");
  const rowsBefore = windowRows(app);
  assert.match(app.run("listEl.innerHTML"), /class="quick is-done"/);

  const panel = app.run('panelHTML(PROBLEMS.find((p) => id(p) === "stacks#2"), STATE["stacks#2"], false)');
  assert.match(panel, /data-grade="4"[^>]*>Fast[^+]*\+45d/, "Fast offers box 5, not 6");
  assert.doesNotMatch(panel, /undefined/);

  app.run('gradeProblem("stacks#2", 4)');
  await settle();
  const got = server.data["stacks#2"];
  assert.deepStrictEqual([got.box, got.kind, got.attempts, got.prev], [5, "quick", 4, prev]);
  assert.strictEqual(windowRows(app), rowsBefore, "no rep slot used");
  assert.strictEqual(String(app.run("dueBadge.textContent")), String(rowsBefore));
  assert.match(app.run("listEl.innerHTML"), /class="quick is-done"/, "step 1 stays ticked");
});


test("an empty sprint hides its badge; New rows and scheduled All statuses get their classes", async () => {
  const app = await loadApp(fakeServer(seed()), { emptySprint: true });
  app.run("render()");
  assert.strictEqual(app.run("SPRINT.length"), 0);
  assert.strictEqual(app.run("sprintBadge.hidden"), true);
  const row = (meter) => app.run(`listRowHTML(PROBLEMS.find((p) => id(p) === "stacks#1"), ${meter})`);
  assert.match(row(false), /class="row row--list row--new"/);
  assert.match(row(true), /class="row row--list"/);
  assert.match(row(true), /class="row__status is-scheduled"/);
});

test("the ICA sprint renders local practice tasks and preserves the algorithm reference list", async () => {
  const app = await loadApp(fakeServer(seed()));
  app.run('VIEW = "sprint"; render()');
  assert.match(app.run("introEl.innerHTML"), /Nubank MX sprint/);
  assert.match(app.run("listEl.innerHTML"), /Block 1/);
  assert.match(app.run("introEl.innerHTML"), /Industry Coding Assessment/);
  assert.strictEqual(app.run('SPRINT.filter(s => s.pri === "essential").length'), 7);
  assert.strictEqual(app.run('SPRINT.filter(s => s.pri === "optional").length'), 17);
  assert.strictEqual(app.run("new Set(SPRINT.map(s => s.slug)).size === SPRINT.length"), true);
  assert.strictEqual(app.run("SPRINT.every(s => SPRINT_GROUP_BY_N[s.g] && (s.maps ? PROBLEM_BY_ID[s.maps]?.title === s.title : Boolean(s.file)))"), true);
  assert.strictEqual(app.run('SPRINT.filter(s => s.maps).every(s => s.url === "https://leetcode.com/problems/" + s.slug + "/")'), true);
  for (const task of JSON.parse(app.run('JSON.stringify(SPRINT.filter(s => !s.maps))'))) {
    const [file, anchor] = task.url.split("#");
    const brief = fs.readFileSync(path.join(__dirname, file), "utf8");
    assert.ok(brief.includes(`id="${anchor}"`), `brief anchor exists for ${task.slug}`);
  }
});

test("original ICA practice uses its local brief label and explicit work path", async () => {
  const app = await loadApp(fakeServer(seed()));
  assert.strictEqual(app.run('sprintFilePath(SPRINT.find(s => s.slug === "ica-account-basics"))'), "fundamentals/industry_coding/accounts.py");
  const panel = app.run('sprintPanelHTML(SPRINT.find(s => s.slug === "ica-account-basics"), {trigger: ""})');
  assert.match(panel, /href="practice\/ica.html#accounts-1"/);
  assert.match(panel, /Open practice brief/);
  assert.doesNotMatch(panel, /Open on LeetCode/);
});

test("sprint reviews use dated files and first attempts use canonical pattern paths", async () => {
  const app = await loadApp(fakeServer(seed()));
  const today = app.run("todayISO()");
  const suggested = slug => app.run(`sprintFilePath(SPRINT.find(s => s.slug === ${JSON.stringify(slug)}))`);
  assert.strictEqual(suggested("two-sum"), `reps/${today}_two-sum.py`, "existing code with a stale catalog flag");
  assert.strictEqual(suggested("valid-anagram"), `reps/${today}_valid-anagram.py`);
  assert.strictEqual(suggested("merge-intervals"), "patterns/arrays_and_strings/merge_intervals.py");
  assert.strictEqual(app.run('sprintFilePath({g: 9, slug: "uncatalogued-problem"})'), "patterns/hashmaps_and_sets/uncatalogued_problem.py");
});

test("sprint status and notes persist without changing catalog grades or the daily window", async () => {
  const server = fakeServer(seed());
  const app = await loadApp(server);
  const catalogBefore = app.run('JSON.stringify(Object.fromEntries(Object.entries(STATE).filter(([k]) => !isSprintKey(k))))');
  const windowBefore = app.run("JSON.stringify(todayWindow())");
  app.run('setSprintStatus("sprint#two-sum", "done")');
  await settle();
  app.run('STATE["sprint#two-sum"].trigger = "review note"; saveState({ immediate: true })');
  await settle();
  assert.deepStrictEqual(server.data["sprint#two-sum"], { status: "done", trigger: "review note" });
  assert.strictEqual(app.run('JSON.stringify(Object.fromEntries(Object.entries(STATE).filter(([k]) => !isSprintKey(k))))'), catalogBefore);
  assert.strictEqual(app.run("JSON.stringify(todayWindow())"), windowBefore);
  const reloaded = await loadApp(server);
  assert.strictEqual(reloaded.run('STATE["sprint#two-sum"].trigger'), "review note");
  reloaded.run('setSprintStatus("sprint#two-sum", "done")');
  await settle();
  assert.strictEqual(server.data["sprint#two-sum"].status, null, "clicking again clears the status");
});
