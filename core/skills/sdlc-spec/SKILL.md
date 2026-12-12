---
name: sdlc-spec
description: >-
  Use esta skill na fase de concepcao (Discovery Mode) para conduzir um alinhamento interativo com o usuario, eliminar ambiguidades e criar .ai-works/<YYYYMMDD-slug>/spec.md com Acceptance Criteria testaveis.
---

# Skill: `sdlc-spec` (Interactive Discovery & Spec)

## Objetivo
Garantir clareza absoluta sobre **O QUÊ** e **POR QUÊ** construir antes de desenhar arquitetura ou escrever código, evitando retrabalho e desperdício de tokens.

## Regras Rígidas deste Modo
- **Modo Interativo Obrigatório:** não assuma requisitos críticos nem pule direto para implementação.
- **Proibido alterar código de produção** durante `sdlc-spec`.

## Passo a Passo

### 1. Contextualização Econômica
- Leia `docs/project/codebase-map.md` e `docs/project/overview.md` (se existirem).
- Se precisar verificar detalhes no código existente, delegue uma consulta pontual ao agent **`explorer`** (`model_tier: fast`) em vez de ler dezenas de arquivos no contexto principal.

### 2. Criar o Diretório do Work
Gere o `Work ID` no formato `YYYYMMDD-slug-curto` usando a data real do sistema (ex.: `20261212-create-customer-screen`) e crie:
- `.ai-works/<YYYYMMDD-slug>/spec.md`
- `.ai-works/<YYYYMMDD-slug>/session.md` (iniciando a Sessão #1 com timestamp real `started_at` e `Current Phase: Spec`)
- `.ai-works/<YYYYMMDD-slug>/scratch/`

### 3. Entrevista Estruturada (Em Blocos Curtos)
Faça perguntas objetivas (3 a 5 por rodada) cobrindo apenas o que ainda estiver ambíguo:
1. **Problema e objetivo** (o que precisa mudar para o usuário/sistema).
2. **In Scope vs. Out of Scope** (cortar ambiguidade de escopo desde o início).
3. **Business Rules e Edge Cases** (validações, estados vazios, erros, permissões).
4. **Critérios de Sucesso / Testabilidade** (como saberemos que está pronto).

Repita o ciclo de perguntas curtas somente até não restarem decisões bloqueantes.

### 4. Redigir `spec.md`
Preencha `.ai-works/<YYYYMMDD-slug>/spec.md` seguindo o template `spec.md` (em `sdlc-init/references/templates/spec.md` ou `core/templates/spec.md`), garantindo:
- Cada `Acceptance Criterion` tem um ID (`AC-01`, `AC-02`, ...), um `Verification Type` (`unit`, `integration`, `contract`, `build`) e um `How to Verify` concreto.
- A seção `Out of Scope` está explícita (ela será auditada depois pelo `scope-guard`).
- Todas as decisões tomadas na conversa estão registradas em `Open Questions Resolved`.

### 5. Checkpoint com o Usuário
- Apresente um resumo objetivo da `spec.md` (linkando o arquivo) e pergunte se está completa ou precisa de ajustes.
- Só avance para `sdlc-plan` após o usuário confirmar a spec (ou pedir para seguir direto para o plano).
