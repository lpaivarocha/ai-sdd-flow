# ADR-0001: Append-Only Interaction Log in `session.md` with Partial Header Read

- **Status:** `Accepted`
- **Date:** `2026-12-12`
- **Related Work:** `20261212-session-interaction-log`

## Context
Users of `ai-sdd-flow` need an auditable record of the discovery and decision dialogue inside each work (`.ai-works/<YYYYMMDD-slug>/`): prompts sent by the user, questions raised by the AI, and answers given by the user. However, **Token Efficiency** when resuming a work in a clean chat (`sdd-session resume`) is a core pillar of the kit. Reading hundreds of transcript lines on every resume would defeat the purpose of starting a clean chat.

## Decision
1. Maintain a **single session artifact** (`.ai-works/<YYYYMMDD-slug>/session.md`) split by `---` into two positional zones:
   - **Operational Header (`lines 1–55`):** metadata, `Resume Pointer`, `Session History`, and `Effort & Token Summary`.
   - **Append-Only Footer (`## Interaction Log`):** chronological entries containing `User Prompt (Verbatim)`, `AI Questions (Objective)`, and `User Answer (Verbatim)`.
2. Adopt **Intentional Asymmetric Fidelity**: user text is always preserved literally (*verbatim*), while AI questions are captured as short, objective bullets (without copying long explanations or code blocks).
3. In **`sdd-session resume`**, instruct default reads to load only **lines `1–55`** (expanding only up to the `## Interaction Log` separator if needed), consulting the `Interaction Log` strictly on demand to audit a specific decision.

## Alternatives Considered
1. **Separate `.ai-works/<work>/interactions.md` file:** keeps `session.md` physically shorter, but splits the save-game across two files and increases synchronization overhead across skills.
2. **100% verbatim transcript including full AI responses:** rapidly bloats the file with redundant explanations already captured in `spec.md`, `plan.md`, and `git diff`.

## Consequences
- **Positive:** complete traceability of verbatim user prompts and answers (including in `archive`), $O(1)$ read cost on resume (`lines 1–55`), and zero changes needed to `archive` in `scripts/install.mjs`.
- **Negative / Trade-offs:** requires discipline across skills (`sdd-session`, `sdd-spec`, `sdd-plan`, `sdd-implement`) to keep the operational header compact (`<= 55` lines) and append new interactions strictly at the end.
