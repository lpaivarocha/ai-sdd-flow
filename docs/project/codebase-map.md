# Codebase Map

> **Regra de Economia de Tokens:** mantenha este arquivo abaixo de **150 linhas**. Atualize apenas quando a estrutura principal, entrypoints ou comandos mudarem.

- **Last Updated:** `2026-12-12`
- **Stack:** Markdown + Node.js ESM (`>= 18`, zero dependencies)

## Directory Layout
```text
ai-sdlc-kit/
├── AGENTS.md                 # Regras de bootstrap deste repositorio-fonte
├── README.md                 # Documentacao principal do kit
├── core/                     # Fonte unica de verdade (agnostica de modelo/IDE)
│   ├── AGENTS.md             # Regras sempre ativas (orcamento <= 120 linhas)
│   ├── skills/               # 9 skills (sdlc-setup, init, spec, plan, implement, session, verify, ship, meta-author)
│   ├── agents/               # 4 subagents (explorer, scope-guard, architect, reviewer)
│   └── templates/            # 8 templates SDD (spec, plan com Tasks, session, adr, overview, architecture, codebase-map, project-AGENTS)
├── adapters/                 # Adaptadores finos por plataforma
│   ├── antigravity/          # plugin.json + model-map.json
│   ├── copilot/              # header.md + model-map.json
│   └── claude-code/          # plugin.json + CLAUDE.md.tmpl + model-map.json
├── scripts/
│   └── install.mjs           # CLI zero-dependency (doctor, build, install, config, archive, scan-secrets)
├── tests/                    # Testes automatizados nativos (node:test, zero-dependency)
├── docs/                     # Memoria viva deste repositorio (project/, adr/)
└── .ai-works/                # Works SDD locais (gitignored)
```

## Key Entrypoints
- `scripts/install.mjs` — CLI principal de validação (`doctor`), compilação (`build`), instalação (`install`), configuração (`config`), histórico (`archive`) e segurança pré-commit (`scan-secrets`).
- `core/AGENTS.md` — regras universais compiladas para todos os adaptadores.
- `AGENTS.md` — guardrails locais para evoluir o próprio `ai-sdlc-kit`.

## Core Modules
| Module / Path | Responsibility | Key Files |
| :--- | :--- | :--- |
| `core/AGENTS.md` | Triagem 3 trilhas (`Fast-Track`, `SDD Light`, `SDD Full`), `Intake Gate`, `Approval Gate`, `AI-TDD`, `Branch & PR` e `Secret Scan` | `core/AGENTS.md` |
| `core/skills/*` | Playbooks sob demanda (*Progressive Disclosure*) de cada fase do ciclo | `sdlc-setup`, `sdlc-init`, `sdlc-spec`, `sdlc-plan`, `sdlc-implement`, `sdlc-session`, `sdlc-verify`, `sdlc-ship`, `sdlc-meta-author` |
| `core/agents/*` | Subagents especializados com `model_tier` (`fast` / `reasoning`) | `explorer.md`, `scope-guard.md`, `architect.md`, `reviewer.md` |
| `core/templates/*` | Contratos Markdown criados nos projetos-alvo e em `.ai-works/` | `session.md`, `spec.md`, `plan.md` (com `Tasks`), `adr.md` |
| `adapters/*` | Metadados e mapeamento de `model_tier` por IDE | `antigravity/`, `copilot/`, `claude-code/` |
| `scripts/install.mjs` | Build multi-IDE, doctor checks e gerenciamento de instalação/archive | `scripts/install.mjs` |

## Fast Commands (Token-Friendly)
- **Doctor / Lint:** `node scripts/install.mjs doctor`
- **Build:** `node scripts/install.mjs build`
- **Secret Scan:** `node scripts/install.mjs scan-secrets`
- **Install Global (Antigravity):** `node scripts/install.mjs install antigravity --global`
- **Tests (Node native):** `node --test --test-concurrency=1`

## Known Hotspots / Gotchas
- **Nunca edite `dist/` manualmente:** edite apenas `core/` e `adapters/` e rode `node scripts/install.mjs build`.
- **Versionamento manual:** `install.mjs build` não incrementa versão sozinho; atualize `"version"` em `adapters/antigravity/plugin.json` e `adapters/claude-code/plugin.json` ao lançar releases.
- **Orçamento rígido:** `core/AGENTS.md` é validado pelo `doctor` para ter `<= 120` linhas.
