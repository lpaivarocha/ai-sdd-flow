# Codebase Map

> **Token Efficiency Rule:** keep this file under **150 lines**. Update only when core structure, entrypoints, or commands change.

- **Last Updated:** `2026-12-24`
- **Stack:** Markdown + Node.js ESM (`>= 18`, zero dependencies)

## Directory Layout
```text
ai-sdd-flow/
├── AGENTS.md                 # Bootstrap rules for this source repository
├── README.md                 # Main kit documentation
├── LICENSE                   # MIT License
├── core/                     # Single source of truth (model- and IDE-agnostic)
│   ├── AGENTS.md             # Always-on rules (budget <= 120 lines)
│   ├── skills/               # 10 skills (sdd-setup, init, spec, plan, implement, session, verify, ship, audit, meta-author)
│   ├── agents/               # 4 subagents (explorer, scope-guard, architect, reviewer)
│   ├── references/           # Shared engineering standards (engineering-standards.md)
│   └── templates/            # 8 SDD templates (spec, plan with Tasks, session, adr, overview, architecture, codebase-map, project-AGENTS)
├── adapters/                 # Thin platform adapters
│   ├── antigravity/          # plugin.json + model-map.json
│   ├── copilot/              # header.md + model-map.json
│   └── claude-code/          # plugin.json + CLAUDE.md.tmpl + model-map.json
├── scripts/
│   └── install.mjs           # Zero-dependency CLI (doctor, build, install, config, archive, scan-secrets)
├── tests/                    # Native automated tests (node:test, zero-dependency)
├── docs/                     # Living memory of this repo (project/, adr/, assets/)
└── .ai-works/                # Local SDD works (gitignored)
```

## Key Entrypoints
- `scripts/install.mjs` — main CLI for validation (`doctor`), compilation (`build`), installation (`install`), configuration (`config`), archiving (`archive`), and pre-commit security (`scan-secrets`).
- `core/AGENTS.md` — universal rules compiled into every adapter.
- `AGENTS.md` — local guardrails for evolving `ai-sdd-flow` itself.

## Core Modules
| Module / Path | Responsibility | Key Files |
| :--- | :--- | :--- |
| `core/AGENTS.md` | 3-track triage (`Fast-Track`, `SDD Light`, `SDD Full`), `Intake Gate`, `Approval Gate`, `AI-TDD`, `Branch & PR`, and `Secret Scan` | `core/AGENTS.md` |
| `core/skills/*` | On-demand playbooks (*Progressive Disclosure*) for each lifecycle phase | `sdd-setup`, `sdd-init`, `sdd-spec`, `sdd-plan`, `sdd-implement`, `sdd-session`, `sdd-verify`, `sdd-ship`, `sdd-audit`, `sdd-meta-author` |
| `core/agents/*` | Specialized subagents with `model_tier` (`fast` / `reasoning`) | `explorer.md`, `scope-guard.md`, `architect.md`, `reviewer.md` |
| `core/templates/*` | Markdown contracts created in target projects and `.ai-works/` | `session.md`, `spec.md`, `plan.md` (with `Tasks`), `adr.md` |
| `adapters/*` | Platform metadata and `model_tier` / `agent_overrides` mappings | `antigravity/`, `copilot/`, `claude-code/` |
| `scripts/install.mjs` | Multi-IDE build, doctor checks, installation, archive, and secret scanning | `scripts/install.mjs` |

## Fast Commands (Token-Friendly)
- **Doctor / Lint:** `node scripts/install.mjs doctor`
- **Build:** `node scripts/install.mjs build`
- **Secret Scan:** `node scripts/install.mjs scan-secrets`
- **Install Global (Antigravity):** `node scripts/install.mjs install antigravity --global`
- **Tests (Node native):** `node --test --test-concurrency=1`

## Known Hotspots / Gotchas
- **Never edit `dist/` manually:** edit only `core/` and `adapters/`, then run `node scripts/install.mjs build`.
- **Manual versioning:** `install.mjs build` does not bump versions automatically; update `"version"` in `adapters/antigravity/plugin.json` and `adapters/claude-code/plugin.json` on releases.
- **Hard budget:** `core/AGENTS.md` is checked by `doctor` to stay `<= 120` lines.
