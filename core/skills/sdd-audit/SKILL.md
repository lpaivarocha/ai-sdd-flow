---
name: sdd-audit
description: >-
  Read-only project health and SDD compliance audit across specs, architecture, code, real tests, security, and production readiness.
---

# Skill: `sdd-audit` (Project Health & SDD Compliance Audit)

## Objective
Run an evidence-backed, read-only engineering health check on an entire repository or targeted module — auditing both **`ai-sdd-flow` compliance** and the 6 foundational pillars in `../../references/engineering-standards.md` — and deliver a prioritized remediation roadmap.

## Hard Rules
- **Strictly Read-Only:** forbidden to edit production code, refactor files, or commit during `sdd-audit`.
- **Never create `.ai-works/` silently:** display the report in chat by default; write an artifact only if the user explicitly asks to save it.
- **Anti-Telephone Rule:** subagents must read files directly from disk — never pass paraphrased summaries instead of real paths.
- **Evidence Required & Confidence Tagging:** tag observations as `CONFIRMED` (verified at `file:line` or real command output), `INFERRED` (deduced from patterns — may be wrong), or `GAP` (not determinable from code — needs human validation). Reject generic textbook advice.

## Steps

### 1. Define Scope & Map Repository (`explorer`)
- Confirm scope: **full repository** (small/medium projects) or a **specific module/directory** (large repositories, e.g., `src/frontend`, to prevent shallow scans).
- Delegate mapping to **`explorer`** (`model_tier: fast`) to collect:
  - Stack, entrypoints, directory structure, test setup, API routes/boundaries, and suspected hotspots (**God Files** / oversized modules).
  - **SDD & Hygiene Compliance:** presence of `AGENTS.md`, `docs/project/` (`overview.md`, `architecture.md`, `codebase-map.md <= 150` lines), `docs/adr/`, `README.md`, and `.ai-works/` in `.gitignore`.

### 2. Run Deterministic Project Signals (Do Not Reinvent Linters)
Run only existing, non-destructive verification commands available in the repository (skip gracefully if absent):
- Project test suite, linter, and typechecker (record real pass/fail/coverage signal).
- Secret scan: run `node <ai-sdd-flow-path>/scripts/install.mjs scan-secrets --target .` (covers pending `git status` changes) **and** inspect tracked files (`git ls-files`, e.g., committed `.env*`, keys, or hardcoded credentials). **Always mask sensitive values** in chat and `audit-report.md` (never print raw secrets).
- Dependency vulnerability check if native to the stack (e.g., `npm audit --omit=dev`, `pip-audit`, `cargo audit` — read-only).

### 3. Adversarial Audit by Focused Lenses (`reviewer`)
Delegate to **`reviewer`** (`model_tier: reasoning`, using configured `--reviewer-model` cross-family override when set) in a clean context, reading target files and `../../references/engineering-standards.md` directly from disk. Run **3 Focused Lenses** (in parallel when supported):
1. **Specs, Docs & Architecture:** alignment between `README.md`/`docs/` and actual code, `UI ≠ Domain ≠ Infra/I/O` boundaries, coupling/cycles, and **God Files / Architectural Collapse**.
2. **Clean Code & Real Tests:** stack idioms, swallowed errors, dead code, hidden global state, and **Mental Mutation Check** (flag tests that mock away real logic or act as coverage theater).
3. **Enterprise Security & Production Readiness:** **In-App** OWASP checks (server-side AuthN/AuthZ on non-public routes, anti-IDOR, strict input validation, parameterized queries, XSS/CSRF, secrets/PII/error hygiene), **Perimeter** recommendations (rate limiting, CORS, CSP/HSTS, TLS, backups/key rotation), plus timeouts, idempotency, pagination, N+1, structured logs, health checks, and UI `loading/empty/error` states.

### 4. Deliver Actionable Audit Report & SDD Handoff
Present a concise, prioritized report in chat (or save to `.ai-works/<YYYYMMDD>-audit-<scope>/audit-report.md` only if requested by the user):
- **SDD & Hygiene Compliance:** checklist (`PASS` / `MISSING` / `OUTDATED` — offer `sdd-init` if uninitialized).
- **Engineering Scorecard:** status per pillar (`Healthy` | `Needs Attention` | `At Risk`) across Specs/Docs, Architecture, Clean Code, Real Tests, Security (App + Perimeter), and Production Readiness.
- **Prioritized Findings (`Blocker`, `Major`, `Minor`):** `[CONFIRMED|INFERRED|GAP]` + `file:line` (when applicable) + concrete fix, separated into **Code Fixes** vs. **Perimeter / Infrastructure Recommendations**.
- **Remediation Roadmap:** prioritize top fixes by real **ROI** (**hotpath**, coupling, and change frequency — **not aesthetics**), grouped into 2–4 actionable work candidates (`Fast-Track`, `SDD Light`, or `SDD Full`), and ask which block (if any) the user wants to tackle next.
