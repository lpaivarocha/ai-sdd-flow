# Session Log & Save-Game: `<Work Title>`

- **Work ID:** `<YYYYMMDD-slug>`
- **Status:** `Active` | `Paused` | `Closed`
- **Current Phase:** `Spec` | `Plan` | `Approval Gate` | `Implement` | `Verify` | `Ship` | `Done`
- **Primary Platform:** `<Antigravity / GitHub Copilot / Claude Code>`

## Resume Pointer (Read first when resuming in a clean chat)
- **Last Completed:** `<last completed milestone or task>`
- **Next Immediate Action:** `<exact next step>`
- **Active Blockers:** `None`
- **Key Decisions & Rejected Hypotheses:**
  - `<prevents the AI from repeating mistakes or re-asking resolved questions>`

## Session History
| # | Started At | Ended At | Effort (min) | Orchestrator (Platform / Model) | Subagents & Models | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `<YYYY-MM-DD HH:MM>` | `<YYYY-MM-DD HH:MM>` | `<0>` | `<tool / model>` | `<e.g., explorer (fast), reviewer (reasoning) or None>` | `<short summary>` |

## Effort & Token Summary (Filled during `sdd-session close`)
- **Total Real Effort (`effort_minutes`):** `<sum of session blocks in minutes>`
- **Estimated Tokens (`tokens_estimated`):** `<approximate heuristic estimate — e.g., ~45k tokens>`
- **Actual Tokens (`tokens_actual`, optional):** `<exact value reported by IDE, if available>`
- **Models Used (Orchestrator & Subagents):** `<e.g., Orchestrator: <tool / model>; Subagents: scope-guard (fast), reviewer (reasoning)>`
- **Archived To:** `<history repo path or "Local only">`

---

## Interaction Log (Append-Only — Do not read on default `resume`)
> On `sdd-session resume`, read only the operational header (lines 1–55) by default. Consult this section on demand only to audit specific decisions or prompts.

### [`<YYYY-MM-DD HH:MM>`] Phase: `<Spec | Plan | Approval Gate | Implement | Verify | Ship>`
- **User Prompt (Verbatim):**
  > `<exact text sent by the user>`
- **AI Questions (Objective):**
  - `<concise question asked by the AI, or "None">`
- **User Answer (Verbatim):**
  > `<exact answer from the user, or "N/A">`
