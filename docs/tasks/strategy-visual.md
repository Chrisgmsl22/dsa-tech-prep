# Strategy walkthrough

Status: complete

Show the student how their existing payment strategies connect to Checkout and its caller. The user requested a visual explanation; the Playground guide requires an interactive page in the existing catalog.

- Scope: apps/playground/lld/strategy_payments/{index.html,styles.css,app.js}, playgrounds.json registration, optional lld category label in home.js. This is a small, bounded visualization; start immediately. No new design decisions or estimated timing needed.
- Acceptance: choose credit card, PayPal or crypto; show client creation, injection into Checkout, pay(amount), delegation, result return. Make the shared IPaymentStrategy contract visible without implying an extra runtime call. Checkout never branches on type. The payment messages mirror the existing source, including its typo. Do not simulate real transfers.
- Controls: Play/Pause, Step, Reset, Speed, strategy selection and amount. Snapshot frames and a plain status line. Visible original Python source in a disclosure; label caller demonstration code separately. Back-link and catalog entry required. Dark existing playground theme, readable and responsive.
- Checks: headless Playwright interaction checks, browser errors, narrow layout, screenshot evidence inspected before completion. Open local preview in Codex browser.
- Study boundary: do not modify any LLD exercise, tests, or student notes. Preserve existing edits to .vscode/settings.json, progress.json, strategy.py, test_strategy.py and reps/dailyTemps.py.
- Starting HEAD: 1c61e329d1e008476829da65296321f78291d5b4. Only files above and this brief belong to this task.
- Models: implementer gpt-6-luna medium for bounded plain HTML/JS; reviewer gpt-6.1-sol medium for behavioral and teaching fidelity. No escalation planned.
- Verification: node syntax and manifest parsing passed. Headless Playwright checked all three outputs, Step, Reset, Play/Pause, Speed and layouts at 360, 800, 1024 and 1280px. Desktop and mobile screenshots were inspected. The catalog link reaches the walkthrough. No runtime errors; the home page's existing missing favicon is unrelated.
- Review: no findings, including a focused final review. Optional caller-label and connector-spacing improvements were accepted and verified. Repair rounds for material findings: 0. User interventions: none. No remaining blockers. Screenshot: thread visualization directory, strategy-payments.png.
