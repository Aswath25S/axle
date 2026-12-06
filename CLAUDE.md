Follow SPEC.md.

Read docs/PROGRESS.md first to see where the build stands.

Current phase: local polish iterations, then deploy on Vercel. docs/BEFORE_DEPLOY.md has the plan, the per-iteration routine, the open checks and the publishing precautions.

<!-- feedback-agent:start -->
## Builder feedback (feedback-agent)

The builder leaves notes on the running dev site (the Feedback button, bottom right). They land in
`feedback/notes.json`, with a readable copy in `feedback/FEEDBACK.md`; both are git-ignored. Every note
must be implemented and removed after completion (or `/feedback-fix` does all of this):

1. At the start of a session, and before reporting any work as finished, run `npm run feedback:open`
   (exits 1 while notes are open).
2. Every note arrives "Unsorted". Read each one and give it a category from what it says:
   `npm run feedback:kind -- F-001 Copy` (Bug, Wrong data, Copy, Design, Idea or Question).
3. For each open note: open `page.url` at `page.viewport` and find `target.selector` / `target.text`,
   so you see what the builder saw. Fix it within the project's spec and rules. If a note would break
   the spec, invent data, or needs a product decision: don't guess, ask the builder and keep it open.
4. Verify the fix with tests and, when browser access is available, a screenshot at the same URL and viewport. If browser access is unavailable, document the visual-verification limitation; do not retain an already incorporated note solely for a missing screenshot.
5. Remove incorporated feedback: `npm run feedback:done -- F-001 "What changed"`. This deletes the note from `feedback/notes.json`, `feedback/FEEDBACK.md`, and the Notes panel; no completed-note archive is kept. Summarize changes in the final report and log real decisions where the project keeps them.
   Keep unresolved, unimplemented, or decision-blocked feedback open. Use `feedback prune` only to remove legacy entries already marked done.
6. Commit the fixes if the project's rules allow it. Never commit `feedback/`.
<!-- feedback-agent:end -->
