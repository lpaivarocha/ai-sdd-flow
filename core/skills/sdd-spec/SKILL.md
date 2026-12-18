---
name: sdd-spec
description: >-
  Conducao interativa (Discovery Mode) para criar .ai-works/<YYYYMMDD-slug>/spec.md com Acceptance Criteria testaveis no SDD Full.
---

# Skill: `sdd-spec` (Interactive Discovery & Spec)

## Objetivo
Garantir clareza absoluta sobre **O QUÊ** e **POR QUÊ** construir antes de desenhar arquitetura ou escrever código, evitando retrabalho e desperdício de tokens.

## Regras Rígidas deste Modo
- **Modo Interativo Obrigatório:** não assuma requisitos críticos nem pule direto para implementação.
- **Proibido alterar código de produção** durante `sdd-spec`.

## Passo a Passo

### 1. Contextualização Econômica e Intake Gate
- Leia `docs/project/codebase-map.md` e `docs/project/overview.md` (se existirem).
- Verifique rapidamente `.ai-works/*/session.md` para identificar se há algum work com `Status: Active` ou `Paused`.
- **Confirmação de Abertura (`Intake Gate`):** se o usuário enviou um prompt espontâneo (sem pedir explicitamente um novo work / `sdd-spec`), **não crie a pasta em `.ai-works/` ainda**. Proponha o `Work ID` (`<YYYYMMDD-slug>`), cite eventual work `Active`/`Paused` encontrado e confirme se deseja: (1) iniciar este novo work via `sdd-spec`, (2) retomar/vincular ao work aberto (`sdd-session`), ou (3) seguir em `Fast-Track`.
- Se precisar verificar detalhes no código existente, delegue uma consulta pontual ao agent **`explorer`** (`model_tier: fast`) em vez de ler dezenas de arquivos no contexto principal.

### 2. Criar o Diretório do Work (Após Confirmação)
Confirmada a abertura do novo work (ou quando solicitada explicitamente pelo usuário), gere o `Work ID` no formato `YYYYMMDD-slug-curto` usando a data real do sistema (ex.: `20261212-create-customer-screen`) e crie:
- `.ai-works/<YYYYMMDD-slug>/spec.md`
- `.ai-works/<YYYYMMDD-slug>/session.md` (iniciando a Sessão #1 com timestamp real `started_at`, `Current Phase: Spec` e registrando no `## Interaction Log` o prompt inicial do usuário *verbatim*)
- `.ai-works/<YYYYMMDD-slug>/scratch/`

### 3. Entrevista Estruturada (Em Blocos Curtos)
Faça perguntas objetivas (3 a 5 por rodada) cobrindo apenas o que ainda estiver ambíguo:
1. **Problema e objetivo** (o que precisa mudar para o usuário/sistema).
2. **In Scope vs. Out of Scope** (cortar ambiguidade de escopo desde o início).
3. **Business Rules e Edge Cases** (validações, estados vazios, erros, permissões).
4. **Critérios de Sucesso / Testabilidade** (como saberemos que está pronto).

Repita o ciclo de perguntas curtas somente até não restarem decisões bloqueantes. Ao fechar a concepção (estratégia **Milestone Flush** — gravação em lote sem editar `session.md` a cada pergunta curta), anexe em `## Interaction Log` de `session.md` o prompt/respostas do usuário *verbatim* e os questionamentos da IA em bullets objetivos (use `None` / `N/A` quando não houver pergunta pendente).

### 4. Redigir `spec.md`
Preencha `.ai-works/<YYYYMMDD-slug>/spec.md` seguindo o template `spec.md` (em `sdd-init/references/templates/spec.md` ou `core/templates/spec.md`), garantindo:
- Cada `Acceptance Criterion` tem um ID (`AC-01`, `AC-02`, ...), um `Verification Type` (`unit`, `integration`, `contract`, `build`) e um `How to Verify` concreto.
- A seção `Out of Scope` está explícita (ela será auditada depois pelo `scope-guard`).
- Todas as decisões tomadas na conversa estão registradas em `Open Questions Resolved`.

### 5. Checkpoint com o Usuário (e Mockup HTML Opcional para UI)
- **Novas telas / redesign de UI (opcional):** se a demanda criar ou redesenhar telas de frontend e ainda não houver Figma/print fechado, sugira (sem bloquear) validar um **protótipo HTML estático** em `.ai-works/<YYYYMMDD-slug>/scratch/mockup-<tela>.html` seguindo `sdd-plan/references/ui-mockup-guide.md` (estados `default / loading / empty / error`) antes de fechar o plano.
- Apresente um resumo objetivo da `spec.md` (linkando o arquivo e eventual mockup) e pergunte se está completa ou precisa de ajustes.
- Só avance para `sdd-plan` após o usuário confirmar a spec (ou pedir para seguir direto para o plano).
