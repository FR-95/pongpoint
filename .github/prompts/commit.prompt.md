---
name: Commit
description: 'Write a Conventional Commit message for the staged changes and commit them.'
argument-hint: 'Optional: extra context or the scope to use'
tools: [execute, read, search]
---

Create a commit for the current changes.

1. Run `git status --short` and `git diff --staged`. If nothing is staged, run `git diff` instead, show the user what would be staged, and ask for confirmation before running `git add`.
2. Read the changed files where the diff alone does not explain the intent.
3. Write a Conventional Commit message:
   - `<type>(<scope>): <subject>` — types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `style`, `perf`, `build`, `ci`.
   - Scope is the affected area, e.g. `reducer`, `settings`, `keys`, `a11y`, `deps`. Omit it if the change is repo-wide.
   - Subject in English, imperative mood, lowercase, no trailing period, max 72 characters.
   - Add a body only when the _why_ is not obvious from the subject. Wrap at 72 columns.
   - Add `BREAKING CHANGE:` in the footer when persisted data (`tt.match.v1`, `tt.settings.v1`, `tt.bindings.v1`) changes shape.
4. If the staged changes cover several unrelated concerns, say so and propose a split instead of writing one vague message.
5. Show the message, then commit with `git commit -m "..."` (use repeated `-m` for the body).
6. Do not push. Do not use `--amend` or `--no-verify` unless the user explicitly asks.
