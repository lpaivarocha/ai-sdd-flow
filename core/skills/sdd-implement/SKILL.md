---
name: sdd-implement
description: >-
  Executes approved plan.md autonomously with AI-TDD, branch protection (feature/*), and scoped tests.
---

# Skill: `sdd-implement` (Autonomous Execution & AI-TDD)

## Objective
Execute the `## Tasks` checklist in the approved `plan.md` with high autonomy, deterministic quality (AI-TDD), and strict adherence to `Target Files`.

## Mandatory Pre-Conditions (Gate Check)
Before editing any file:
1. Read `.ai-works/<work>/plan.md` and verify `Approval Status: Approved` and `Execution Mode` (`Autonomous` or `Supervised`; if missing or `Pending`, default to `Supervised` for safety).
2. **If NOT approved**, stop immediately and return to the `sdd-plan` **Approval Gate**.
3. **Branch Protection (`main`/`master`) & `Base Branch` Sync:** read `Base Branch` in `plan.md` (default `main`, or `master` if `main` does not exist). When the Git repository already has commits:
   - If already on a dedicated `feature/*` or `hotfix/*` branch for **this** work, reuse it.
   - Otherwise (if on `<base-branch>`, `main`, `master`, or an old `feature/*` / `hotfix/*` branch from **another work** — never stack a new work on top of another!), verify the working tree is clean (if uncommitted changes exist, **STOP** and notify the user). If `feature/<slug>` (or `hotfix/<slug>`) already exists locally for this work, run `git checkout <branch>`; otherwise run `git fetch origin <base-branch>` and create/switch to `feature/<slug>` from `origin/<base-branch>` via `git checkout --no-track -b feature/<slug> origin/<base-branch>` (fallback to local `<base-branch>` if remote `origin` does not exist) — automatically in `Autonomous`, or after brief confirmation in `Supervised` — before editing any code or test file.

## Steps

### 1. Surgical Context Load (Token Efficiency)
- Read only: `docs/project/codebase-map.md`, `.ai-works/<work>/plan.md` (which includes `## Tasks`), lines `1–55` of `.ai-works/<work>/session.md`, and the current task's `Target Files`.
- Update `session.md` to `Current Phase: Implement`.

### 2. Task-by-Task Autonomous Loop (`AI-TDD`)
For each pending task in `plan.md` `## Tasks`:
1. **Design / Write Test First (`Red`):**
   - Write or update the test verifying the task's `Acceptance Criterion` (unit, integration, or contract).
   - If the target code is not testable, extract pure logic into a testable unit within scope first.
   - Run the **Scoped Test Command** and confirm the expected failure (for new behavior or bugfixes).
2. **Implement Clean Modular Code (`Green`):**
   - Follow `../../references/engineering-standards.md` and the planned file decomposition — create every `CREATE` entry in `Target Files`, keep **thin entrypoints** passing the **Boundary Litmus Test**, and **never collapse separate planned modules/responsibilities into a single God File**.
   - Keep code, variables, and identifiers idiomatic and in **English**.
3. **Verify with Real Evidence (`Refactor & Check`):**
   - Run the **Scoped Test Command** with concise runner flags (avoid dumping verbose logs into context).
   - Mark `- [x]` in `plan.md` only after real passing execution evidence.

### 3. Scope Discipline, `Execution Mode` & *Always-Allow Friendly* Commands
- **Respect `Execution Mode` in `plan.md`:**
  - **`Autonomous`:** do not interrupt the user for steps already covered by `plan.md`/`spec.md`; **STOP** only for real technical blockers, edits needed outside `Target Files` (`Scope Drift`), or conflicting requirements.
  - **`Supervised`:** confirm briefly with the user before sensitive steps (branch creation, external commands, or moving between task blocks).
- ***Always-Allow Friendly* Commands:** whenever using the terminal, run **1 simple, direct command per call** (e.g., `git status --short`, `git diff --stat`, `node --test`) without chaining `;`/`&&`, pipes (`|`), redirections, subshells (`$()`), or inline variables so the IDE can reuse prefix approvals.

### 4. Session Hygiene During Execution (`Milestone Flush`)
- Avoid editing `session.md` on trivial steps. Run **Milestone Flush** (batch-appending to `## Interaction Log` and updating `Resume Pointer <= 55 lines`) only when pausing on a blocker / `Scope Drift` check / new user instruction, or at a `checkpoint`.
- After completing all code tasks, advance automatically to **`sdd-verify`**.
