---
name: sdlc-meta-author
description: >-
  Use esta skill quando o usuario quiser criar ou evoluir uma skill, agent ou rule no ai-sdlc-kit ou no projeto atual, mantendo Progressive Disclosure, portabilidade entre IDEs e economia de tokens.
---

# Skill: `sdlc-meta-author` (Governance for Skills, Agents & Rules)

## Objetivo
Garantir que toda nova customização (skill, agent ou rule) siga o padrão do `ai-sdlc-kit` sem inflar o contexto nem acoplar a uma única IDE ou modelo.

## Regras de Arquitetura para Novas Customizações

### 1. Escolher o Tipo Certo
- **Rule (`AGENTS.md`):** use **somente** para princípios universais que precisam valer em 100% dos turnos. **Orçamento rígido:** mantenha `core/AGENTS.md` abaixo de **120 linhas**.
- **Skill (`skills/<name>/SKILL.md`):** use para procedimentos multi-passo e playbooks sob demanda. A `description` no frontmatter é o gatilho de ativação — escreva em terceira pessoa deixando claro **o que faz** e **quando usar**.
- **Agent (`agents/<name>.md`):** use quando precisar de papel especializado, contexto isolado (sem viés) ou execução em modelo mais barato (`fast`) ou mais forte (`reasoning`).

### 2. Padrão de Economia de Tokens (*Progressive Disclosure*)
- Mantenha cada `SKILL.md` enxuto e acionável (idealmente <= 100 linhas).
- Coloque exemplos longos, tabelas extensas ou guias de referência em `skills/<name>/references/` e linke a partir do `SKILL.md`.
- Não ensine conceitos básicos de programação que o modelo já sabe; foque apenas nos gates, formatos e procedimentos específicos do fluxo.

### 3. Portabilidade Multi-Plataforma e Multi-Modelo
- **Nunca hardcode nomes de tools exclusivos de uma IDE** (ex.: escreva *"execute os testes do projeto"* em vez de citar uma tool proprietária).
- **Nunca hardcode nomes comerciais de modelos no `core/`** — use sempre `model_tier: fast | balanced | reasoning` e deixe o mapeamento nos `adapters/*/model-map.json`.
- Mantenha o padrão de idioma: explicações em **Português (PT-BR)**, nomes de arquivos/pastas/skills/agents/conceitos técnicos em **Inglês**.

### 4. Checklist ao Publicar no `ai-sdlc-kit`
- [ ] Nome em `kebab-case` (Inglês) sem colisão com skills/agents existentes.
- [ ] Frontmatter YAML válido (`name` e `description`; em agents, incluir `model_tier` e `read_only`).
- [ ] Rodar `node scripts/install.mjs build` e `node scripts/install.mjs doctor`.
- [ ] Reinstalar no(s) adaptador(es) ativo(s) e validar carregamento.
