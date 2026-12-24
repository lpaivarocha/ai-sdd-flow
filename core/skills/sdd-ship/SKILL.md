---
name: sdd-ship
description: >-
  Safe delivery: branch protection (PR to main), mandatory scan-secrets, living docs review, commit/PR summary, and sdd-session close.
---

# Skill: `sdd-ship` (Delivery & Living Memory)

## Objective
Close the delivery cycle with updated living documentation, a PR/commit traceable to `Acceptance Criteria`, and a clean work close without polluting project Git history.

## Steps

### 1. Git Hygiene, Branch Protection & Mandatory Secret Scan (`Pre-Commit Security Gate`)
Before preparing any commit/PR or closing the work:
1. **Branch Protection (`<base-branch>`, `main`/`master`):** if no Git repository is initialized, skip this check without error and note it briefly. Otherwise, check active branch (`git branch --show-current`) and `Base Branch` in `plan.md` (default `main`/`master`): if the repo already has commits and the active branch is `<base-branch>`, `main`, or `master`, **block** direct commit/push — create/switch to `feature/<slug>` (features/improvements) or `hotfix/<slug>` (bugfixes) first and deliver via Pull Request to `<base-branch>`.
2. Run the mandatory deterministic secret scan across candidate files (`staged`, `modified`, and `untracked`) using the kit CLI (`kitRoot` in `~/.ai-sdd-flow.json` or local kit path):
   ```bash
   node <ai-sdd-flow-path>/scripts/install.mjs scan-secrets --target .
   ```
   *(If the CLI is unavailable in the environment, inspect `git status --porcelain`, `git diff`, `git diff --cached`, and `untracked` file contents for `.ai-works/`, `.env*`, `*.pem`/`*.key`, `PRIVATE KEY` blocks, tokens/API keys, URIs with `user:pass@`, and hardcoded `password`/`secret`/`token` assignments.)*
3. **Blocking Gate & User Decision:** if **any** potential secret is found:
   - **STOP immediately** (do not run `git commit`/`push` or `close` yet).
   - Report each finding (`file:line` + detected type) with the **sensitive value masked** (never print raw secrets).
   - Explicitly ask the user how to proceed: **(a)** move to env var / remove the value, **(b)** add the file to `.gitignore`, or **(c)** proceed as a confirmed false-positive/dummy fixture. Log the alert and *verbatim* decision in `session.md` `## Interaction Log`.

### 2. Review Documentation, `README.md` & Living Memory
Whenever the work changes usage flows, CLI/commands, configuration, env vars, endpoints, architecture, or user-visible capabilities, always review:
- **`README.md`:** setup instructions, commands, examples, and user-visible capabilities.
- **Living memory (`docs/project/`):** `docs/project/overview.md`, `architecture.md`, and `codebase-map.md` (keeping **<= 150 lines**).
- **Decisions & guides (`docs/`):** confirm `Status: Accepted` on ADRs created in `docs/adr/` and update any affected technical/API guides.
- If no documentation update is needed, state explicitly: **"Docs reviewed — no updates needed"**.

### 3. Delivery: Commit, `Base Branch` Sync, Push & Pull Request Creation
Draft the **Conventional Commit** (English) and **PR Description** (summary, `Acceptance Criteria`, verification evidence, and risks). If Step 2 modified docs, re-run `scan-secrets` before committing. Follow **`Execution Mode`** in `plan.md` (if absent, default to `Supervised`):
- **`Autonomous`:** only after `sdd-verify` passes and `scan-secrets` reports `0` findings, run simple direct commands (1 command per call):
  1. `git add <work-files>` + `git commit -m "<message>"`.
  2. If remote `origin` does not exist, stop at the local commit and notify the user. If `origin` exists, run `git fetch origin <base-branch>` and `git rev-list --count HEAD..origin/<base-branch>`: if behind (`> 0`), run `git merge --no-edit origin/<base-branch>` (on conflict, **STOP** immediately and inform the user; if new commits are merged, re-run tests before pushing).
  3. Run `git push -u origin <branch>` and create the PR non-interactively via **`gh pr create --base <base-branch> --title "<title>" --body-file <file>`** (or `--body "<summary>"`), returning the PR URL. *(If `gh` is not installed/authenticated, finish the push and return the direct PR creation URL.)*
- **`Supervised`:** present the commit/PR summary and ask for explicit confirmation before running `git commit`, sync/merge, `git push`, or `gh pr create --base <base-branch>`.

### 4. Close Session & Work (`sdd-session close`)
Run **Mode 3 (`close`)** of `sdd-session` to:
- Record real effort (`effort_minutes`) and token estimate (`tokens_estimated`).
- Close the work (`Status: Closed`).
- Offer/run optional archive to the private history repository.

### 5. Lightning Retrospective (Continuous Improvement)
If a repeatable error, key convention, or reusable pattern surfaced during the work:
- Suggest in 1–2 lines adding a short rule to local `AGENTS.md` or evolving a skill via **`sdd-meta-author`**.
