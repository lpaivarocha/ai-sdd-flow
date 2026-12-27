---
name: sdd-init
description: >-
  Bootstraps SDD in greenfield/brownfield repos: creates AGENTS.md, docs/project/ (codebase-map <= 150 lines), docs/adr/, and .ai-works/.
---

# Skill: `sdd-init` (Project Bootstrap)

## Objective
Initialize the SDD project structure in a target repository, creating living documentation and the non-versioned `.ai-works/` area with minimal token overhead.

## Safety Rule
- **Never run bootstrap silently.** If the user has not explicitly asked for it, ask first whether they want to initialize the repository with `ai-sdd-flow`.

## Steps

### 1. Identify Greenfield vs. Brownfield
- **Existing project (`Brownfield`):** delegate initial mapping to **`explorer`** (`model_tier: fast`) to capture stack, top-level tree, entrypoints, actual build/test/lint commands, and local conventions.
- **New project (`Greenfield`):** ask 3–5 concise questions covering project name, goal, target stack, **project profile** (*script/prototype* vs. *production/enterprise/portfolio*), test strategy, and upfront alignment across the **3 architectural axes** in `../../references/engineering-standards.md`: (1) **Boundaries & Dependencies** (*Layered*, *Clean/Hexagonal — Ports & Adapters*, persistence abstraction/DI), (2) **Communication** (sync contracts vs. events/Pub-Sub), and (3) **Resilience & Scaling** (in-app fault tolerance + perimeter scaling). Record agreed choices in `docs/project/architecture.md` and suggest an initial `ADR` in `docs/adr/` for lasting structural choices.

### 2. Create / Update Versioned Project Structure
Use templates from `./references/templates/` (or `core/templates/` in the source repo), adapting to discovered facts without overwriting useful existing content:
- `AGENTS.md` — local rules, stack, and real commands (`build`, `scoped test`, `full test`, `lint`). If it already exists, propose a merge preserving existing rules.
- `docs/project/overview.md` — vision, personas, In Scope / Out of Scope.
- `docs/project/architecture.md` — stack, project profile, architectural style, dependency boundaries, communication, resilience/perimeter scaling, and testability principles.
- `docs/project/codebase-map.md` — **compact map strictly <= 150 lines** (directory layout, entrypoints, key modules, fast commands, and gotchas).
- `docs/adr/` — ready for future `ADR`s (add a short `README.md` or `.gitkeep` if empty).

### 3. Configure Non-Versioned Area (`.ai-works/`)
- Create `.ai-works/` at the repository root.
- Inspect `.gitignore`: if `.ai-works/` is not listed, append:
  ```gitignore
  # AI SDD Flow local works (non-versioned)
  .ai-works/
  ```

### 4. Local Adapters (Optional)
If the project is also used with **GitHub Copilot** or **Claude Code**, offer to install local adapters (`.github/` or `CLAUDE.md`) via `scripts/install.mjs`.

### 5. Validation & Handoff
- Verify `docs/project/codebase-map.md` is **<= 150 lines**.
- Verify `.ai-works/` is gitignored (`git check-ignore .ai-works/` when Git is present).
- Present a concise summary of created files and ask if any adjustments are needed before starting the first work (`sdd-spec`).
