# AI SDD Flow — Core Rules (`AGENTS.md`)

Predictable, testable, token-efficient **AI-SDD (Spec-Driven Development)** workflow.

## 1. Language
- Respond and write specs/plans in the **user's prompt language** (default: English); keep code, commits, file names, skills, agents, and technical terms in **English**.

## 2. Triage (3 Tracks)
- **Fast-Track (`<= 2` files, low risk):** confirm → branch `hotfix/<slug>`/`feature/<slug>` → minimal change + test → review docs/README if usage/commands/config changed → `scan-secrets` → PR (no `.ai-works/`, no subagents).
- **SDD Light (`3–5` files, no structural change):** `.ai-works/<YYYYMMDD-slug>/plan.md` (`Scope`, `AC-XX`, `Target Files`, `Tasks`) + `session.md` → **Approval Gate** → `sdd-implement` → `sdd-verify` (`reviewer` only) → `sdd-ship`.
- **SDD Full (`> 5` files or structural change):** `sdd-init` (if missing) → `sdd-spec` → `sdd-plan` (`Tasks` in `plan.md`) → **Approval Gate** → `sdd-implement` → `sdd-verify` (`scope-guard` + `reviewer`) → `sdd-ship`.

## 3. Intake Gate & Bootstrap
For spontaneous `SDD Light`/`SDD Full` prompts (without an explicit work request):
- **Never create `.ai-works/` silently.**
- If neither `docs/project/codebase-map.md` nor `.ai-works/` exists: propose `sdd-init` (or `Fast-Track`).
- If `.ai-works/` exists: check `Active`/`Paused` works in `.ai-works/*/session.md` and propose in 2–3 lines: (1) open `<YYYYMMDD-slug>`, (2) resume an open work (`sdd-session`), or (3) `Fast-Track`.

## 4. Modes & Approval Gate
- **Discovery (`sdd-spec`, `sdd-plan`):** interactive; **forbidden to edit production code**; stop at **Approval Gate** and require explicit user approval before implementing.
- **Autonomous (`sdd-implement`):** only after approval; execute `plan.md` within `Target Files`; stop only on real blockers, unforeseen decisions, or `Scope Drift`.

## 5. AI-TDD & Real Evidence
- Every `Acceptance Criterion` requires verification (`unit`, `integration`, `contract`, or `build`).
- Follow **Test → Implement → Verify**; never mark a task complete without real execution evidence.

## 6. Token Efficiency & Model Tiering
- Read `docs/project/codebase-map.md` first; on resume, read only **lines 1–55** of `session.md` + `plan.md`.
- Run **Scoped Tests** during implementation; run the full suite only in `sdd-verify`.
- Use `fast` (`explorer`, `scope-guard`) for exploration/scope checks and `reasoning` (`architect`, `reviewer`) only where it adds value.

## 7. Repository Hygiene & Security
- Never commit `.ai-works/` (`.gitignore`); keep `docs/project/codebase-map.md` `<= 150` lines.
- **Branch & PR Workflow:** never commit or push directly to `main`/`master` (exception: initial commit in an empty repository with zero commits). Before editing code on `main`/`master`, create `feature/<slug>` or `hotfix/<slug>` and merge via Pull Request.
- **Mandatory Pre-Commit Secret Scan:** before any commit or close (`sdd-ship`), scan `staged`, `modified`, and `untracked` files for secrets, passwords, tokens, private keys, or `.env`. On any finding, **STOP**, report masked values, and await user decision.
