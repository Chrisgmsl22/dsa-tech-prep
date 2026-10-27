# Add git acp

Status: complete

The user requests a global command `git acp "practice"` that stages all changes, commits with the supplied message, and pushes. Implement as a global Git shell alias usable from zsh; no zsh reload should be needed. No existing global alias.acp was found.

This is a small configuration change, authorized to start immediately. Use the dev-harness implementer and independent reviewer. No design document or measured effort estimate is needed.

Acceptance: require a nonempty message before staging; use git add -A, commit with the supplied message, and push sequentially, stopping on any failure. Preserve unrelated config. Do not commit or push the user's current repository. Verify in disposable repositories and a local bare remote, including a quoted message and missing-message behavior. No actual external push is authorized by this setup request.

Boundary: global Git alias.acp only, plus this brief. Repo already has unrelated pending tracker changes in app.js, README.md and docs/tasks/show-previous-note.md. Do not touch them. Global config writes require sandbox escalation; request it with a clear justification if needed.

Study boundary: not applicable. Implementer and reviewer: gpt-6-luna, medium. No escalation in model. Repair rounds: 0.

Installed alias.acp in /Users/christiangonzalez/.gitconfig. Both agents verified disposable repositories and local bare remotes. Missing/empty messages fail before staging; quoted messages remain literal. A subdirectory invocation stages changes throughout the repository. Independent review: no findings. Failure sequencing was inspected through the && chain; individual command failures were not injected. No external remote or current repository was committed or pushed. No user intervention or open decisions remain.
