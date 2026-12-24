# `ai-sdd-flow` — Repository Bootstrap Rules

You are inside the source repository of **`ai-sdd-flow`**.

## 1. Installing, configuring, or verifying kit prerequisites
- Read and follow `core/skills/sdd-setup/SKILL.md`.
- Use `scripts/install.mjs` (`doctor`, `build`, `install`, `config`, `archive`, `scan-secrets`).

## 2. Evolving `ai-sdd-flow` itself
- **Single source of truth:** make all edits in `core/` and `adapters/` — never edit generated files in `dist/` manually.
- Follow `core/skills/sdd-meta-author/SKILL.md`:
  - Keep `core/AGENTS.md` under **120 lines**.
  - Keep `core/` 100% model-agnostic and IDE-agnostic (use `model_tier: fast | balanced | reasoning` in `core/agents/`).
  - Write `core/` in concise, LLM-first **English**; instruct agents to respond and write user-facing specs/plans in the **user's prompt language** (default: English) while keeping code, commits, file names, skills, agents, and technical terms in **English**.
- After changes, validate with:
  ```bash
  node scripts/install.mjs doctor
  node scripts/install.mjs build
  node --test --test-concurrency=1
  ```
