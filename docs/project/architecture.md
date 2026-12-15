# Architecture

- **Last Updated:** `2026-12-15`

## Tech Stack
- **Language / Runtime:** Markdown + Node.js ESM (`>= 18`, zero external dependencies)
- **Frameworks / Core Libraries:** Node.js built-ins only (`node:fs`, `node:path`, `node:os`, `node:child_process`, `node:url`)
- **Storage / Persistence:** File-based (`core/`, `adapters/`, `~/.ai-sdd-flow.json`, `.ai-works/<YYYYMMDD-slug>/`)
- **Testing & Validation Stack:** `node scripts/install.mjs doctor`, `node scripts/install.mjs build`, Node built-in test runner (`node --test --test-concurrency=1`)

## High-Level Structure
1. **`core/` (Single Source of Truth):** contém as regras universais (`core/AGENTS.md`), as 9 skills (`core/skills/*/SKILL.md`), os 4 subagents com `model_tier` abstrato (`core/agents/*.md`) e os 8 templates SDD (`core/templates/*.md`).
2. **`adapters/` (Thin Platform Layer):** manifestos e mapeamentos de `model_tier` para `antigravity` (`plugin.json` + `model-map.json`), `copilot` (`header.md` + `model-map.json`) e `claude-code` (`plugin.json` + `CLAUDE.md.tmpl` + `model-map.json`).
3. **`scripts/install.mjs` (Compiler & Installer CLI):** valida orçamentos e frontmatters (`doctor`), compila `core/` + `adapters/` para `dist/` (`build`), instala nos destinos globais/locais (`install`), arquiva works concluídos (`archive`) e verifica vazamento de secrets pré-commit (`scan-secrets`).

## Key Integrations & External Dependencies
- **Git:** controle de versão e inspeção de `git diff` pelo `scope-guard`.
- **Host IDEs:** Antigravity (`~/.gemini/config/plugins/ai-sdd-flow` ou `.agents/plugins/`), GitHub Copilot (`.github/`), Claude Code (`.claude/` + `.claude-plugin/`).

## Quality & Testability Principles
- **Progressive Disclosure & Token Budgets:** `core/AGENTS.md <= 120` linhas, `SKILL.md` enxutos e `codebase-map.md <= 150` linhas, validados deterministicamente pelo `doctor`.
- **Deterministic Compilation:** `dist/` é efêmero e 100% reproduzível a partir de `core/` + `adapters/`.
- **Zero-Dependency AI-TDD:** testes automatizados do CLI ou de contratos de templates/skills devem usar apenas módulos nativos do Node (`node:test` + `node:assert/strict`).

## Architectural Decisions (ADRs)
Consulte `docs/adr/` para decisões estruturais registradas.
