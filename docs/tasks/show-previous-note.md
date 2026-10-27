# Show saved notes when a problem opens

Status: complete

The user wants the saved trigger note visible whenever a problem opens, including an ungraded Today rep. Remove the grade gate for notes without changing grading, category visibility, file-path visibility, or stored progress.

## Planning gate

Small, clear UI change with low uncertainty. Start immediately under the user's explicit request. No separate design is needed. Effort is limited to implementation and independent review; no timed estimate was measured.

## Acceptance criteria and checks

- Opening an ungraded Today rep shows its saved note automatically, with no reveal action.
- The note remains editable and uses existing autosave. Empty notes still have an input. New, All, and graded panels retain their note fields.
- Grades, dates, and existing progress are unchanged by opening a row. Category and solution path retain their existing gates.
- Remove stale text that claims notes appear only after grading. Run existing JavaScript checks and verify the UI headlessly with isolated invented progress. Save and inspect a screenshot.

## Boundary and study rules

Repository: /Users/christiangonzalez/Dev/dsa-tech-prep. Starting revision: 18ad884242c15970ec45a35e672e2d42873ec9a5. The checkout was clean before this brief. Expected product changes are in apps/prep-tracker/app.js and relevant documentation only. Do not change progress.json or solve student exercises.

## Results and review

- Implementer: gpt-6-luna, medium. Reviewer: gpt-6-luna, medium. No escalation.
- Verification: all 72 existing JavaScript tests pass; git diff --check is clean. Headless Chrome with isolated invented progress confirmed the saved note appears before grading, the 4 grade buttons remain, category/path gates remain, and stored progress is unchanged. Screenshot inspected at /private/tmp/prep-note-open-row.png. Real progress.json was untouched.
- Independent review: no findings. Direct inspection confirmed the existing textarea and autosave binding remain. Existing tests do not specifically assert note visibility; the browser check covers that behavior.
- Accepted/rejected findings: none. Browser verification required sandbox escalation for local server binding and Playwright cache writes; it completed successfully. The missing favicon returned 404 and does not affect this change.
- Repair rounds: 0.
- User intervention: explicitly requested automatic note visibility before grading.
- Open decisions or limits: none.
