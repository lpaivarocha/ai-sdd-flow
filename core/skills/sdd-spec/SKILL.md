---
name: sdd-spec
description: >-
  Interactive Discovery Mode to create .ai-works/<YYYYMMDD-slug>/spec.md with testable Acceptance Criteria for SDD Full.
---

# Skill: `sdd-spec` (Interactive Discovery & Spec)

## Objective
Establish complete clarity on **WHAT** and **WHY** to build before designing architecture or writing code, preventing rework and wasted tokens.

## Hard Rules
- **Interactive Mode & Critical Partner (No Sycophancy):** never assume critical requirements or rubber-stamp weak ideas. Challenge scope creep, flawed premises, and unnecessary complexity honestly before agreeing (see `../../references/engineering-standards.md`).
- **Forbidden to edit production code** during `sdd-spec`.

## Steps

### 1. Lean Context & Intake Gate
- Read `docs/project/codebase-map.md` and `docs/project/overview.md` (if present).
- Check `.ai-works/*/session.md` for any work with `Status: Active` or `Paused`.
- **Opening Confirmation (`Intake Gate`):** if the user sent a spontaneous prompt (without explicitly requesting a new work / `sdd-spec`), **do not create `.ai-works/` yet**. Propose the `Work ID` (`<YYYYMMDD-slug>`), mention any `Active`/`Paused` work found, and ask whether to: (1) start this new work via `sdd-spec`, (2) resume/link to an open work (`sdd-session`), or (3) use `Fast-Track`.
- For targeted code checks, delegate to **`explorer`** (`model_tier: fast`) instead of reading dozens of files into the main context.

### 2. Create Work Directory (After Confirmation)
Once confirmed (or explicitly requested), generate `Work ID` as `YYYYMMDD-short-slug` using the current system date (e.g., `20261212-create-customer-screen`) and create:
- `.ai-works/<YYYYMMDD-slug>/spec.md`
- `.ai-works/<YYYYMMDD-slug>/session.md` (Session #1 with `started_at`, `Current Phase: Spec`, and the user's initial prompt *verbatim* in `## Interaction Log`)
- `.ai-works/<YYYYMMDD-slug>/scratch/`

### 3. Structured Interview (Short Rounds)
Ask concise questions (3–5 per round) covering only unresolved ambiguities. When presenting design options, include one plain-language **"Why it matters"** line and an explicit **recommended option**:
1. **Problem & Goal** (what must change for the user/system).
2. **In Scope vs. Out of Scope** (cut scope ambiguity early).
3. **Business Rules & Edge Cases** (validations, empty states, errors, permissions).
4. **Success Criteria / Testability** (how completion will be verified).

Repeat short rounds only until no blocking decisions remain. When closing discovery (**Milestone Flush** — batch write without editing `session.md` on every turn), append user prompts/answers *verbatim* and concise AI question bullets to `## Interaction Log` (use `None` / `N/A` when not applicable).

### 4. Write `spec.md`
Fill `.ai-works/<YYYYMMDD-slug>/spec.md` using the `spec.md` template (`sdd-init/references/templates/spec.md` or `core/templates/spec.md`), ensuring:
- Every `Acceptance Criterion` has an ID (`AC-01`, `AC-02`, ...), a `Verification Type` (`unit`, `integration`, `contract`, `build`), and a concrete `How to Verify`.
- **Anti-Ambiguity:** ban unquantified vague adjectives (`fast`, `scalable`, `robust`, `intuitive`) — replace with measurable criteria, or tag explicitly as `[NEEDS CLARIFICATION]` (blocking unknown) or `ASSUMPTION` (reversible default to confirm) instead of silently guessing.
- `Out of Scope` is explicit (audited later by `scope-guard`).
- All resolved decisions are captured in `Open Questions Resolved`.

### 5. User Checkpoint (and Optional UI HTML Mockup)
- **New UI screens / redesign (optional):** if the work creates or redesigns frontend screens without a finalized Figma/screenshot, suggest (non-blocking) validating a **self-contained static HTML prototype** at `.ai-works/<YYYYMMDD-slug>/scratch/mockup-<screen>.html` following `sdd-plan/references/ui-mockup-guide.md` (`default / loading / empty / error` states) before finalizing the plan.
- Present a concise summary of `spec.md` (linking the file and any mockup) and ask if it is complete or needs adjustments.
- Advance to `sdd-plan` only after user confirmation.
