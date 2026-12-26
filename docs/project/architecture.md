# Architecture

- **Last Updated:** `2026-12-24`

## Tech Stack
- **Language / Runtime:** Markdown + Node.js ESM (`>= 18`, zero external dependencies)
- **Frameworks / Core Libraries:** Node.js built-ins only (`node:fs`, `node:path`, `node:os`, `node:child_process`, `node:url`)
- **Storage / Persistence:** File-based (`core/`, `adapters/`, `~/.ai-sdd-flow.json`, `.ai-works/<YYYYMMDD-slug>/`)
- **Testing & Validation Stack:** `node scripts/install.mjs doctor`, `node scripts/install.mjs build`, Node built-in test runner (`node --test --test-concurrency=1`)

## High-Level Structure
1. **`core/` (Single Source of Truth):** universal rules (`core/AGENTS.md`), 10 skills (`core/skills/*/SKILL.md` + `references/`), 4 subagents with abstract `model_tier` (`core/agents/*.md`), shared engineering standards (`core/references/engineering-standards.md`), and 8 SDD templates (`core/templates/*.md`).
2. **`adapters/` (Thin Platform Layer):** manifests and `model_tier` / `agent_overrides` mappings for `antigravity` (`plugin.json` + `model-map.json`), `copilot` (`header.md` + `model-map.json`), and `claude-code` (`plugin.json` + `CLAUDE.md.tmpl` + `model-map.json`).
3. **`scripts/install.mjs` (Compiler & Installer CLI):** validates budgets and frontmatter (`doctor`), compiles `core/` + `adapters/` into `dist/` (`build`), installs into global/local targets (`install`), archives closed works (`archive`), and scans for leaked secrets pre-commit (`scan-secrets`).

## Key Integrations & External Dependencies
- **Git & GitHub CLI (`gh`):** branch protection, `Base Branch` sync, `git diff` inspection by `scope-guard`/`reviewer`, and optional non-interactive PR creation in `Autonomous` mode.
- **Host IDEs:** Antigravity (`~/.gemini/config/plugins/ai-sdd-flow` or `.agents/plugins/`), GitHub Copilot (`.github/`), Claude Code (`.claude/` + `.claude-plugin/`).

## Quality & Testability Principles
- **Progressive Disclosure & Token Budgets:** `core/AGENTS.md <= 120` lines (checked by `doctor` and unit tests), lean `SKILL.md` files (`<= 100` lines), and `codebase-map.md <= 150` lines (enforced by unit tests).
- **Deterministic Compilation:** `dist/` is ephemeral and reproducible from `core/` + `adapters/` + optional user config overrides (`~/.ai-sdd-flow.json`).
- **Zero-Dependency AI-TDD:** automated tests use Node.js built-ins only (`node:test` + `node:assert/strict`).

## Architectural Decisions (ADRs)
See `docs/adr/` for recorded structural decisions.
