---
name: sdd-verify
description: >-
  Post-implementation audit: SDD Light uses a single reviewer; SDD Full combines scope-guard (fast), full tests, and reviewer.
---

# Skill: `sdd-verify` (Scope Guard, QA & Independent Review)

## Objective
Verify rigorously and without bias that the implementation matches the approved `plan.md`, passes all tests/builds, and satisfies 100% of `Acceptance Criteria`, calibrating subagent usage to the track (`SDD Light` vs. `SDD Full`).

## Steps

### 1. Update Phase & Identify Track
- Update `.ai-works/<work>/session.md` to `Current Phase: Verify`.
- Check `Track` in `.ai-works/<work>/plan.md` (`SDD Light` vs. `SDD Full`) and inspect `git status --short` + `git diff --stat` / `git diff`.

### 2. Full Verification Commands
Run the **Final Verification Commands** defined in `plan.md` (full test suite, lint, typecheck, build, and `scan-secrets`).
- If any command fails, fix and re-run until 100% green.

### 3. Independent Audit (Calibrated by Track)
- **Anti-Telephone Rule:** never replace `spec.md`, `plan.md`, or `git diff` with summaries when delegating — pass file paths for direct reading from disk; if a summary conflicts with disk, **disk wins**.
- **Cross-Family Review (Recommended):** whenever supported by the IDE, configure a different model family for `reviewer` via `node scripts/install.mjs config --reviewer-model "<model>" --platform <antigravity|copilot|claude-code>` (takes precedence over `agent_overrides.reviewer` in `model-map.json`; re-run `build`/`install` afterward).
- **If `SDD Light` (`<= 5` files, no structural change):**
  - **Skip a separate `scope-guard`** to save tokens.
  - Delegate in **1 single call** to **`reviewer`** (`model_tier: reasoning`) pointing to `plan.md` (on disk) + real Git diff to audit **scope (`Target Files`), AC compliance, test quality (AI-TDD), bugs, edge cases, and security**.
- **If `SDD Full` (`> 5` files or structural change):**
  1. Delegate to **`scope-guard`** (`model_tier: fast`) pointing to `spec.md`, `plan.md`, and real Git diff:
     - If `FAIL` due to **Critical Scope Drift**: revert out-of-scope changes or consult the user.
     - If `FAIL` due to **Missing Acceptance Criteria**: return to `sdd-implement` to close the gap with a test.
  2. Delegate to **`reviewer`** (`model_tier: reasoning`) in a clean context. For large or high-risk changes, invoke in parallel with read-only **Focused Lenses**: `Correctness & Edge Cases`, `Security & Contracts`, and `Test Quality & AI-TDD`.

**Handling Findings & Convergence Loop:**
- **Completion claims (`[x]`) are not evidence:** verify real code behavior and test output against every `AC-XX`, classifying gaps as `missing`, `partial`, or `contradicts`.
- Fix all `Blocker`, `Major`, and `AC-XX` gaps; if rework is required, append corrective tasks (append-only, never deleting prior tasks) to `plan.md`, re-run tests, and re-verify until converged.
- Address `Minor` items when safe and within scope; skip `Nit` items that cause unnecessary churn.

### 4. Final Verification Report
Present a concise summary to the user containing:
- Verdict from `scope-guard` (in `SDD Full`) and `reviewer` (plus fixed items)
- Real test/build/lint results
- Mark `T-FINAL` as `[x]` in `plan.md` `## Tasks` and signal readiness for **`sdd-ship`**.
