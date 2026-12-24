---
name: sdd-meta-author
description: >-
  Guidelines to create or evolve skills, agents, and rules in ai-sdd-flow with Progressive Disclosure, portability, and token efficiency.
---

# Skill: `sdd-meta-author` (Governance for Skills, Agents & Rules)

## Objective
Ensure every new or updated customization (skill, agent, or rule) follows `ai-sdd-flow` standards without bloating context or coupling to a single IDE or model.

## Architecture Rules for Customizations

### 1. Choose the Right Primitive
- **Rule (`AGENTS.md`):** use **only** for universal principles that must apply on 100% of turns. **Hard budget:** keep `core/AGENTS.md` under **120 lines**.
- **Skill (`skills/<name>/SKILL.md`):** use for multi-step procedures and on-demand playbooks. Frontmatter `description` is the activation trigger — write in third person clearly stating **what it does** and **when to use it** (`<= 140` chars).
- **Agent (`agents/<name>.md`):** use when you need a specialized role, isolated clean context (low bias), or a cheaper (`fast`) / stronger (`reasoning`) model tier.

### 2. Token Efficiency (*Progressive Disclosure*)
- Keep each `SKILL.md` concise and actionable (ideally <= 100 lines).
- Place long examples, reference tables, or detailed guides in `skills/<name>/references/` and link from `SKILL.md`.
- Do not teach basic programming concepts the model already knows; focus strictly on gates, formats, and workflow rules.

### 3. Multi-Platform & Multi-Model Portability
- **Never hardcode IDE-exclusive tool names** (e.g., write *"run project tests"* instead of naming a proprietary tool).
- **Never hardcode commercial model names in `core/`** — always use `model_tier: fast | balanced | reasoning` and keep mappings in `adapters/*/model-map.json`.
- **Language convention:** write `core/` in concise, LLM-first **English**; instruct agents to respond and write user-facing specs/plans in the **user's prompt language** (default: English) while keeping code, commits, file names, skills, agents, and technical terms in **English**.

### 4. Publishing Checklist in `ai-sdd-flow`
- [ ] `kebab-case` English name with no collision against existing skills/agents.
- [ ] Valid YAML frontmatter (`name` and `description`; for agents, include `model_tier` and `read_only`).
- [ ] Run `node scripts/install.mjs build` and `node scripts/install.mjs doctor`.
- [ ] Reinstall active adapter(s) and verify loading.
