# AI SDD Flow (`ai-sdd-flow`)

> A model-agnostic, multi-IDE plugin for **Spec-Driven Development (SDD) with AI coding agents** — combining **AI-TDD**, **Scope Guard**, **Model Tiering**, and **Session Continuity**.

---

## 1. Why I Built This

Working with AI coding agents on real software projects tends to break down in four predictable ways:

1. **The agent jumps straight into code** before requirements, edge cases, or out-of-scope boundaries are clear — leading to expensive rework.
2. **Context gets lost across sessions and tools:** when you pause at the end of the day, open a clean chat, or switch IDEs (e.g., Antigravity → GitHub Copilot), the agent rediscovers the repository from scratch and burns tens of thousands of tokens.
3. **Unchecked autonomy causes *Scope Drift*:** in autonomous mode, agents edit files nobody asked for or mark tasks complete without real test evidence.
4. **Tool lock-in:** your rules, prompts, skills, and subagents stay trapped in a single IDE's proprietary format.

I built **`ai-sdd-flow`** to turn my AI-assisted workflow into a **plain-Markdown engineering contract** — split between a **100% portable Core** (`core/`) and **thin platform adapters** (`adapters/`) for **Antigravity**, **GitHub Copilot**, and **Claude Code**.

---

## 2. Goal

Bring structure, predictability, and auditability to AI-assisted engineering so any task — from a 1-file fix to a multi-module feature — is **specified before coding, verified with real tests, guarded against scope drift, and resumable across sessions**, regardless of the model (Gemini, Claude, GPT) or IDE you use.

---

## 3. What It Delivers in Practice

| Pillar | How `ai-sdd-flow` delivers it |
| :--- | :--- |
| **Engineering Standards & Quality First** | Engineering quality always outweighs token savings. A shared `core/references/engineering-standards.md` anchors critical discovery (*No Sycophancy*), proportional architecture (4 invariants, thin entrypoints + *Boundary Litmus Test*, anti-God File), real tests (*Mental Mutation Check*), OWASP security (app + perimeter), and production readiness (resilience + perimeter scaling). |
| **Token Efficiency** | Ultra-lean `AGENTS.md` (< 120 lines), *Progressive Disclosure* in skills/references, compact `codebase-map.md` (< 150 lines), explicit `Target Files`, scoped tests during implementation, and **Model Tiering** (`fast` for exploration/scope checks, `reasoning` only where it pays off). |
| **Real Session Continuity** | Each work keeps a `.ai-works/<YYYYMMDD-slug>/session.md` (*save-game* header + append-only `Interaction Log` with verbatim user prompts/answers). On `resume`, the agent reads only **lines 1–55** to stay token-efficient. |
| **Controlled Autonomy** | **Interactive Discovery** (`sdd-spec` + `sdd-plan`) → mandatory **Approval Gate** (where you pick the **`Base Branch`** and **`Execution Mode`**: `Autonomous` or `Supervised`) → `sdd-implement` audited independently by `scope-guard` and `reviewer`. |
| **Testable Quality (`AI-TDD`)** | Every `Acceptance Criterion` defines a verification strategy upfront. The agent follows **Test → Implement → Verify** and never marks a task done without real execution evidence. |
| **Clean Git, Automatic PRs & Living Docs** | Living docs (`docs/project/`, `docs/adr/`) stay versioned and are reviewed alongside `README.md` during `sdd-ship`; `.ai-works/` stays gitignored (with optional archiving). No direct commits to `main`/`master` (or your chosen `Base Branch`) — the agent syncs the base, creates `feature/<slug>` or `hotfix/<slug>`, runs `scan-secrets`, and in `Autonomous` mode opens the **Pull Request** automatically via `gh pr create`. |
| **Multi-IDE Portability & Language Adaptation** | One source of truth (`core/`) compiled into **Antigravity** (native plugin), **GitHub Copilot** (`.github/`), and **Claude Code** (customizable adapter). Core instructions are written in lean, LLM-first English, while the agent responds and writes user-facing plans/specs in **your prompt language** (English, Portuguese, French, etc.). |

---

## 4. How the Workflow Operates

The kit uses **three tracks** to avoid unnecessary bureaucracy and save tokens:

- **`Fast-Track` (`<= 2` files, low risk):** small fix or isolated change → confirm understanding, create `hotfix/*`/`feature/*`, apply minimal edit + test, review `README.md`/`docs/` if usage/commands/config changed, run `scan-secrets`, and open a PR (no `.ai-works/`, no subagents; defaults to `SDD Light` for auth/payments, schema/API contracts, or new dependencies unless overridden).
- **`SDD Light` (`3–5` files, no structural change):** unified `.ai-works/<YYYYMMDD-slug>/plan.md` (`Scope`, `AC-XX`, `Target Files`, `Tasks`) + `session.md`, keeping the **Approval Gate** and using only **1** subagent (`reviewer`) in `sdd-verify`.
- **`SDD Full` (`> 5` files or architectural change):** full lifecycle:

```mermaid
flowchart LR
    Init["sdd-init\n(Bootstrap + codebase-map)"] --> Spec["sdd-spec\n(Interactive Discovery)"]
    Spec --> Plan["sdd-plan\n(Unified plan.md + Tasks + ADRs)"]
    Plan --> Gate{"Approval Gate"}
    Gate -->|"Approved"| Impl["sdd-implement\n(Autonomous + AI-TDD)"]
    Impl <--> Sess["sdd-session\n(Checkpoint / Resume)"]
    Impl --> Verify["sdd-verify\n(scope-guard + reviewer)"]
    Verify --> Ship["sdd-ship\n(scan-secrets, docs, PR & close)"]
```

---

## 5. Getting Started (Setup & Prerequisites)

### Prerequisites
- **Git**
- **Node.js >= 18** *(the CLI `scripts/install.mjs` uses Node built-ins only — zero `npm install`)*

### Option 1 — AI-Assisted Setup (Recommended)
1. Clone the repository:
   ```bash
   git clone https://github.com/lpaivarocha/ai-sdd-flow.git
   ```
2. Open `ai-sdd-flow` in **Antigravity**, **GitHub Copilot**, or **Claude Code** and ask:
   > *"Run the `sdd-setup` skill to check prerequisites and install `ai-sdd-flow`."*
3. The agent checks Git/Node, runs `doctor`, installs the local plugin/adapters, and configures your preferences (including an optional archive repo).

### Option 2 — Direct CLI (1 minute)
```bash
# 1. Verify prerequisites and kit integrity
node scripts/install.mjs doctor

# 2. (Optional) Configure a cross-family reviewer model and/or private archive repo BEFORE install
node scripts/install.mjs config --reviewer-model "<model-name>" --platform antigravity
node scripts/install.mjs config --archive-repo /path/to/ai-works-history

# 3. Install as a global Antigravity plugin (~/.gemini/config/plugins/ai-sdd-flow)
node scripts/install.mjs install antigravity --global

# 4. (Optional) Install GitHub Copilot adapter into a target project
node scripts/install.mjs install copilot --target /path/to/your-project

# 5. (Optional) Install minimal customizable Claude Code adapter into a target project
node scripts/install.mjs install claude --target /path/to/your-project

# 6. Scan candidate commit files for leaked secrets/credentials
node scripts/install.mjs scan-secrets --target /path/to/your-project
```

---

## 6. Structure Created Inside Target Projects (`sdd-init`)

When starting an SDD task in a project without this layout, the agent detects it and offers to run `sdd-init`:

```text
<your-project>/
├── AGENTS.md                              # Versioned: stack, commands, and local rules
├── .gitignore                             # Automatically adds `.ai-works/`
├── docs/                                  # Versioned: living project memory
│   ├── project/
│   │   ├── overview.md
│   │   ├── architecture.md
│   │   └── codebase-map.md                # Compact (<= 150 lines) for token efficiency
│   └── adr/                               # Architecture Decision Records
└── .ai-works/                             # NOT versioned (gitignored)
    └── 20261212-create-customer-screen/   # One directory per work (YYYYMMDD-slug)
        ├── spec.md                        # WHAT and WHY (SDD Full; optional in SDD Light)
        ├── plan.md                        # HOW (Target Files, AI-TDD, Tasks, Approval Status)
        ├── session.md                     # Save-game (header <= 55 lines) + Models + Interaction Log
        └── scratch/                       # Temporary files & optional UI HTML mockups
```

When closing a work (`sdd-session close`), `session.md` consolidates **real effort (`effort_minutes`)**, **token estimates (`tokens_estimated` + optional `tokens_actual`)**, and **AI models used by orchestrator and subagents**, and can archive the folder into your private history repo:

```bash
node scripts/install.mjs archive --work "/path/to/project/.ai-works/20261212-create-customer-screen"
```

---

## 7. Skills & Agents Catalog

### Skills (`core/skills/`)
| Skill | Phase / Purpose |
| :--- | :--- |
| **`sdd-setup`** | Checks prerequisites, installs missing runtimes (with confirmation), runs `doctor`, and installs adapters. |
| **`sdd-init`** | Bootstraps SDD in *greenfield* or *brownfield* projects + creates `codebase-map.md`. |
| **`sdd-spec`** | Interactive discovery: structured interview, optional self-contained HTML UI prototype in `scratch/` for new screens, and testable `spec.md`. |
| **`sdd-plan`** | Technical design (unified `plan.md` with `Target Files`, optional `UI Mockup Reference`, `Tasks` with `Deps`, and pre-approval consistency check) for `SDD Light` or `SDD Full`, ADRs, and mandatory **Approval Gate** (`Base Branch` + `Execution Mode`: `Autonomous` or `Supervised`). |
| **`sdd-implement`** | Plan execution with **AI-TDD**, safe sync with `origin/<base-branch>`, isolated branch creation, and scoped tests. |
| **`sdd-session`** | *Save-game* (`checkpoint`), token-efficient `resume` (lines `1–55`), *Milestone Flush* on `Interaction Log`, and `close` with metrics, models used, and archive. |
| **`sdd-verify`** | Track-calibrated independent verification (**Anti-Telephone Rule** + convergence loop — completion claims are not evidence): `SDD Light` uses a single `reviewer`; `SDD Full` combines `scope-guard` (`fast`) + full tests + `reviewer` (`reasoning`, supporting **Focused Lenses** and **Cross-Family Review** via `agent_overrides`). |
| **`sdd-ship`** | `Base Branch`/`main` protection (`feature/*`/`hotfix/*`), mandatory `scan-secrets` gate, mandatory `README.md` & `docs/` review, sync + automatic PR (`gh pr create` in `Autonomous`), and `close`. |
| **`sdd-audit`** | Read-only project health & SDD compliance audit across specs, architecture, clean code, real tests (*Mental Mutation Check*), OWASP security (app + perimeter), and production readiness using focused lenses. |
| **`sdd-meta-author`** | Governance for creating and evolving skills, agents, and rules while keeping portability and low token cost. |

### Agents (`core/agents/`) & `Model Tiering`
| Agent | `model_tier` | Role |
| :--- | :--- | :--- |
| **`explorer`** | `fast` | Maps *brownfield* repositories and returns a compact synthesis without polluting main context. |
| **`scope-guard`** | `fast` | Audits real `git diff` against `spec.md` and `plan.md` directly from disk, catching `Scope Drift`, **Missing Planned Files / Architectural Collapse**, and missing ACs. |
| **`architect`** | `reasoning` | Compares 2–3 paths (including *"do not build / reuse existing"*), surfaces the `Riskiest Assumption`, defines `Target Files`, security (app + perimeter), and ADRs. |
| **`reviewer`** | `reasoning` | Adversarial `Code Review` reading directly from disk against `references/engineering-standards.md` (Mental Mutation Check, anti-God File, OWASP, **Focused Lenses** in `SDD Full`, and *Cross-Family* override via `--reviewer-model` / `agent_overrides`). |

---

## 8. Repository Architecture

```text
ai-sdd-flow/
├── AGENTS.md               # Bootstrap rules for agents working on this repo
├── README.md
├── LICENSE                 # MIT License
├── core/                   # Single source of truth (model- and IDE-agnostic)
│   ├── AGENTS.md           # Always-on core rules (<= 120 lines)
│   ├── skills/             # 10 skills in open SKILL.md format
│   ├── agents/             # 4 agents with abstract model_tier
│   ├── references/         # Shared engineering standards (engineering-standards.md)
│   └── templates/          # 8 SDD & session.md templates
├── adapters/               # Thin platform layers
│   ├── antigravity/        # plugin.json + model-map.json
│   ├── copilot/            # header.md + model-map.json
│   └── claude-code/        # plugin.json + CLAUDE.md.tmpl + model-map.json
├── docs/                   # Living docs, ADRs, and visual assets
├── tests/                  # Zero-dependency native test suite (node:test)
└── scripts/
    └── install.mjs         # Zero-dependency CLI (doctor, build, install, config, archive, scan-secrets)
```

---

## 9. Language Convention & Contributing

- **Repository & Core (`core/`, `adapters/`, `docs/`, code, commits):** concise, LLM-first **English**.
- **Runtime Interaction:** agents adapt to the **user's prompt language** (default: English) for explanations, specs, and plans, while keeping code, commits, file names, and technical terms in English.
- **Evolving the kit:** edit only `core/` or `adapters/` (never `dist/`), follow `core/skills/sdd-meta-author/SKILL.md`, and validate with `node scripts/install.mjs doctor`, `node scripts/install.mjs build`, and `node --test --test-concurrency=1`.

---

## 10. License

Distributed under the **MIT License**. See [LICENSE](./LICENSE) for details.
