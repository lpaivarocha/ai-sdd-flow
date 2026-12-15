# `ai-sdd-flow` — Repository Bootstrap Rules

Você está dentro do repositório-fonte do **`ai-sdd-flow`**.

## 1. Se o usuário quer instalar, configurar ou verificar pré-requisitos do kit
- Leia e siga integralmente `core/skills/sdd-setup/SKILL.md`.
- Utilize `scripts/install.mjs` (`doctor`, `build`, `install`, `config`, `archive`).

## 2. Se o usuário quer evoluir o próprio `ai-sdd-flow`
- **Fonte única de verdade:** faça todas as edições em `core/` e `adapters/` — nunca edite arquivos gerados em `dist/` manualmente.
- Siga as diretrizes de `core/skills/sdd-meta-author/SKILL.md`:
  - Mantenha `core/AGENTS.md` abaixo de **120 linhas**.
  - Mantenha o `core/` 100% agnóstico de modelo e IDE (use `model_tier: fast | balanced | reasoning` em `core/agents/`).
  - Respeite a convenção de idioma: explicações em **Português (PT-BR)**, código, arquivos, pastas e conceitos técnicos em **Inglês**.
- Após alterações, valide com:
  ```bash
  node scripts/install.mjs doctor
  node scripts/install.mjs build
  ```
