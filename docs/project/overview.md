# Project Overview

- **Project Name:** `ai-sdd-flow`
- **Last Updated:** `2026-12-24`

## Vision & Objective
`ai-sdd-flow` standardizes AI-assisted software engineering (**AI-SDD**) through **Spec-Driven Development (SDD)**, **AI-TDD**, **Scope Guard**, **Model Tiering**, and **Session Continuity**. It provides a single Markdown source of truth (`core/`) compiled via thin adapters for **Antigravity**, **GitHub Copilot**, and **Claude Code**, preventing rework from unclear requirements, context loss across sessions/IDEs, and token waste.

## Target Users / Personas
- **Software Engineers & Tech Leads:** need predictability, scope control (`Approval Gate` + `scope-guard`), and session continuity on real AI-assisted projects.
- **Multi-IDE AI Practitioners:** switch across Antigravity, GitHub Copilot, and Claude Code without rewriting rules, skills, and subagents for each tool.

## Core Capabilities (In Scope)
- Automatic 3-track triage (`Fast-Track`, `SDD Light`, `SDD Full`) with `Intake Gate` for spontaneous prompts.
- End-to-end SDD lifecycle (`sdd-init`, `sdd-spec`, `sdd-plan`, `sdd-implement`, `sdd-session`, `sdd-verify`, `sdd-ship`, `sdd-audit`, `sdd-setup`, `sdd-meta-author`).
- Shared engineering foundation (`core/references/engineering-standards.md`): critical discovery (*No Sycophancy*), pragmatic architecture (anti-God File), real tests (*Mental Mutation Check*), OWASP security (app + perimeter), and production readiness.
- Specialized subagents with abstract `model_tier` (`explorer`, `scope-guard`, `architect`, `reviewer`), supporting Focused Lenses and optional *Cross-Family Review* (`--reviewer-model` / `agent_overrides`).
- Cross-session and cross-IDE continuity via `.ai-works/<YYYYMMDD-slug>/session.md` (compact save-game header + append-only `Interaction Log`) with metrics and optional archiving.
- Optional self-contained static HTML UI mockups in `.ai-works/<work>/scratch/` during Discovery.
- Mandatory pre-commit secret scan (`scan-secrets`) and living docs/`README.md` review gate before shipping.
- Zero-dependency Node.js ESM CLI (`scripts/install.mjs`) for `doctor`, `build`, `install`, `config`, `archive`, and `scan-secrets`.

## Explicit Non-Goals (Out of Scope)
- Coupling `core/` to a single commercial model or IDE-proprietary tool.
- Requiring external npm dependencies (`npm install` / `node_modules`) for the core CLI.
- Committing local work drafts and session logs (`.ai-works/`) into target repositories.

## Key Constraints
- `core/AGENTS.md` must stay under **120 lines**.
- `docs/project/codebase-map.md` must stay under **150 lines**.
- Language convention: repository and `core/` written in concise, LLM-first **English**; agents respond and write user-facing specs/plans in the **user's prompt language** (default: English).
