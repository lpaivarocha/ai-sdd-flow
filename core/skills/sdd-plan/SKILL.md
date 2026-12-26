---
name: sdd-plan
description: >-
  Creates a unified plan.md (Target Files, AI-TDD, Tasks) for SDD Light or SDD Full, proposes ADRs, and stops at the Approval Gate.
---

# Skill: `sdd-plan` (Technical Plan, Tasks & Approval Gate)

## Objective
Translate requirements into a unified `plan.md` (with `Target Files`, `AI-TDD` strategy, and executable `## Tasks` checklist), stopping strictly at the **Approval Gate** before any code change.

## Hard Rules
- **Forbidden to edit production code** during `sdd-plan`.
- **Native Tools First (Low Friction):** in `Discovery / Plan` mode, prefer native IDE file read/search tools and avoid unnecessary shell/Git commands (`date`, `cat`, `grep`, `git status`/`git branch`) before the `Approval Gate`.
- **Mandatory Approval Gate:** never start `sdd-implement` without explicit user approval of `plan.md`.

## Steps

### 1. Load Minimal Context & Select Track (`SDD Light` vs. `SDD Full`)
- Read `docs/project/codebase-map.md`, `docs/project/architecture.md`, `../../references/engineering-standards.md` (when designing features/architecture), and `.ai-works/<work>/spec.md` (if present).
- **`SDD Light` (`3–5` files, low/medium risk, no structural change):** skip separate `spec.md` and `architect`; run one short Q&A round if `Scope`/`AC-XX` are ambiguous, fill `Scope & Acceptance Criteria` inline in `plan.md`, and initialize `session.md` (`Started At`, `Orchestrator (Platform / Model)`, and initial prompt via *Milestone Flush*). If creating/redesigning a UI screen without a finalized Figma/screenshot, suggest (optional, non-blocking) validating an HTML prototype at `.ai-works/<work>/scratch/mockup-<screen>.html` following `references/ui-mockup-guide.md`.
- **`SDD Full` (`> 5` files or structural change):** use existing `spec.md` and delegate to **`architect`** (`model_tier: reasoning`) only when real structural trade-offs exist. **Anti-Telephone Rule:** always pass original file paths on disk and never replace artifacts with summaries. If a lasting architectural decision arises, create an `ADR` at `docs/adr/XXXX-title-in-english.md`.
- For targeted inspection of existing contracts/interfaces, delegate a scoped lookup to **`explorer`** (`model_tier: fast`).

### 2. Write Unified `plan.md` (with `## Tasks`)
Create `.ai-works/<work>/plan.md` containing:
- **Track:** `SDD Light` | `SDD Full`, **UI Mockup Reference:** `None` *(or approved `./scratch/mockup-<screen>.html`)*, **Base Branch:** `main` *(or user-selected)*, **Execution Mode:** `Pending`, and `Approval Status: Pending Approval`.
- **Scope & Acceptance Criteria** *(inline for `SDD Light` only)*.
- **Technical Approach:** concise, modular (no God Files), and designed for **AI-TDD testability** following `../../references/engineering-standards.md`.
- **Security & Production Readiness:** list required in-app security controls (AuthZ, validation, safe queries), **Perimeter** recommendations (rate limiting, CORS, CSP/HSTS), and production readiness controls (timeouts, idempotency, pagination, structured logs) when applicable.
- **Target Files (Scope Contract):** exact table (`CREATE`, `MODIFY`, `DELETE`, `TEST`).
- **AI-TDD & Verification Strategy:** **Scoped Test Command** and **Final Verification Commands**.
- **Tasks (Executable Checklist):** small, ordered tasks (`T-01`, `T-02`...) referencing `AC-XX`, `Target Files`, `Deps: none | T-XX` (to flag independent parallel lanes in `SDD Full` while keeping sequential execution wherever dependencies exist), and verification; `T-FINAL` must include `sdd-verify` (`reviewer` in `SDD Light`; `scope-guard` + `reviewer` in `SDD Full`) and full verification.
- **Risks & Mitigations.**
- **Pre-Approval Consistency Check (Read-Only Self-Audit):** before triggering the Approval Gate, verify: (1) every `AC-XX` maps to at least one task, (2) every task file appears in `Target Files`, (3) zero unresolved placeholders (`TODO`, `???`, `<placeholder>`), pending `[NEEDS CLARIFICATION]` tags, unconfirmed `ASSUMPTION`s, or unquantified vague adjectives remain, and (4) zero terminology drift exists between `spec.md` and `plan.md` (or internally in `SDD Light`).

### 3. Update `session.md` & Trigger Approval Gate
- Update `.ai-works/<work>/session.md` to `Current Phase: Approval Gate`.
- Present a concise plan summary (track, approach, `Target Files`, AI-TDD strategy, risks, and tasks) linking `plan.md` (and `spec.md` for `SDD Full`).
- **STOP** and explicitly ask the user to confirm: (a) plan approval, (b) **`Base Branch`** to branch from (default `main`/`master`, or another chosen branch), and (c) **`Execution Mode`**:
  - **`Autonomous` (Recommended / Low Friction):** executes the approved plan autonomously with simple *Always-Allow Friendly* commands, stopping only on real blockers or `Scope Drift`.
  - **`Supervised` (Step by Step):** confirms with the user before sensitive steps (branch creation, external commands, or transitions between task blocks).
- Only after explicit approval: record `Base Branch`, `Execution Mode`, and `Approval Status: Approved` (with timestamp) in `plan.md`, run **Milestone Flush** on `## Interaction Log`, and proceed to `sdd-implement`.
