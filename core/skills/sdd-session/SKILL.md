---
name: sdd-session
description: >-
  Save-game (checkpoint), token-efficient resume in a clean chat (lines 1-55), and close with metrics, models used, and archive.
---

# Skill: `sdd-session` (Save-Game, Resume & Close)

## Objective
Ensure seamless continuity across sessions and IDEs (Antigravity, GitHub Copilot, Claude Code) while reducing token usage in long chats and tracking real effort, models used, and verbatim user history.

## Cross-Cutting Rule: `Milestone Flush` on `Interaction Log`
To avoid spending tool calls editing `session.md` on every short exchange, batch-append accumulated interactions (**Milestone Flush**) at the **4 natural milestones** — (1) work creation (`Spec`/`SDD Light`), (2) `Approval Gate` exit, (3) `checkpoint`/`pause` or blocker, and (4) `close` (`sdd-ship`) — always preserving user prompts/answers *verbatim* and concise AI question bullets.

## Operating Modes

### Mode 1: `checkpoint` / `pause` (Save Current State)
Use at end of day, when switching IDEs, or when chat history grows long:
1. Use the current timestamp already available in the IDE context (fall back to terminal `date` / `Get-Date` only if unavailable in context).
2. Close the active row in `Session History` filling `Ended At`, `Effort (min)`, `Orchestrator (Platform / Model)`, `Subagents & Models` invoked (e.g., `explorer (fast), reviewer (reasoning)` or `None`), and a 1-line summary.
3. Update **`Resume Pointer`** keeping the entire operational header (above `---` / `## Interaction Log`) **<= 55 lines** (`Last Completed`, `Next Immediate Action`, `Active Blockers`, `Key Decisions & Rejected Hypotheses`).
4. Run **Milestone Flush** into **`## Interaction Log`** (append-only footer) with any pending *verbatim* prompts/answers and objective AI questions.
5. Set `Status: Paused` (if pausing) and ensure `## Tasks` in `plan.md` reflects actual state.
6. Inform the user: *"Checkpoint saved at `.ai-works/<work>/session.md`. You can open a clean chat and say: `resume work <work-id>`."*

### Mode 2: `resume` (Resume Work in a Clean Chat)
Use when the user asks to continue an existing work:
1. Locate `.ai-works/<work>/` (if no ID was provided, list `Active` or `Paused` works in `.ai-works/`).
2. **Surgical Read (Token Efficiency):** read **only**:
   - `docs/project/codebase-map.md` (if present)
   - **Lines 1–55** (operational header) of `.ai-works/<work>/session.md` — expand only up to the `## Interaction Log` separator if needed, and read `Interaction Log` **only on demand** to audit a specific decision
   - `.ai-works/<work>/plan.md` (which includes `## Tasks`)
   *(Read `spec.md` only if present and needed for the current phase.)*
3. Use the current IDE context timestamp (or `date`/`Get-Date` only if unavailable), add a new row to `Session History` (`Started At`, `Orchestrator (Platform / Model)`, `Subagents & Models`), and set `Status: Active`.
4. Present a 3–5 line summary confirming where work stopped and the immediate next step, then continue from the matching phase.

### Mode 3: `close` (Close Session & Work)
Use when finishing delivery (`sdd-ship`) or closing a work:
1. Use the current IDE context timestamp (or `date`/`Get-Date` only if unavailable) and close the active `Session History` row (including `Orchestrator (Platform / Model)` and `Subagents & Models`).
2. Compute **`Total Real Effort (effort_minutes)`** by summing all `Session History` entries.
3. Fill **`Estimated Tokens (tokens_estimated)`** (explicitly labeled as a heuristic estimate), leave **`Actual Tokens (tokens_actual, optional)`** ready, and consolidate **`Models Used (Orchestrator & Subagents)`** listing every model used across the work.
4. Run the final **Milestone Flush** into **`## Interaction Log`** (including any `scan-secrets` alerts / `Verify` and `Ship` decisions), and set `Status: Closed` and `Current Phase: Done` in `session.md` (and `Status: Completed` in `spec.md`, if present).
5. **Optional Archive:** if `archiveRepo` is configured (or the user wants to archive), run:
   ```bash
   node <ai-sdd-flow-path>/scripts/install.mjs archive --work ".ai-works/<work-id>" --archive-repo "<archive-repo-path>"
   ```
   Record the destination in `Archived To`.
