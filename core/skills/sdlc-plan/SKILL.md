---
name: sdlc-plan
description: >-
  Use esta skill apos a spec.md para elaborar o plano tecnico (plan.md com Target Files e estrategia AI-TDD), ADRs necessarios, checklist executavel (tasks.md) e parar no Approval Gate antes de qualquer codigo.
---

# Skill: `sdlc-plan` (Technical Plan, Tasks & Approval Gate)

## Objetivo
Traduzir a `spec.md` em um plano técnico executável, verificável e com contrato de escopo claro (`Target Files`), encerrando obrigatoriamente no **Approval Gate** antes de iniciar a implementação.

## Regras Rígidas deste Modo
- **Proibido alterar código de produção** durante `sdlc-plan`.
- **Approval Gate Obrigatório:** nunca iniciar `sdlc-implement` sem aprovação explícita do usuário após apresentar `plan.md` e `tasks.md`.

## Passo a Passo

### 1. Ler Contexto Mínimo Necessário
- Leia `.ai-works/<work>/spec.md`, `docs/project/codebase-map.md` e `docs/project/architecture.md`.
- Se precisar inspecionar arquivos específicos para confirmar contratos/interfaces, delegue ao **`explorer`** (`model_tier: fast`).

### 2. Design Técnico (com `architect` quando aplicável)
- Para mudanças médias/complexas ou decisões arquiteturais relevantes, delegue a análise técnica ao agent **`architect`** (`model_tier: reasoning`).
- Garanta **Design for Testability (AI-TDD)**: se a lógica estiver acoplada à UI/infra, planeje isolar a regra em unidade pura/testável.
- Se houver decisão estrutural duradoura com alternativas reais, crie um `ADR` em `docs/adr/XXXX-titulo-em-ingles.md`.

### 3. Escrever `plan.md`
Crie `.ai-works/<work>/plan.md` contendo:
- **Technical Approach** claro e enxuto.
- **Target Files (Scope Contract):** tabela exata de arquivos a criar (`CREATE`), modificar (`MODIFY`) e testar (`TEST`). Isso reduz tokens na execução e dá base objetiva ao `scope-guard`.
- **AI-TDD & Verification Strategy:** comando rápido de **Scoped Test** para o loop Red → Green e comandos de verificação final.
- **Risks & Mitigations.**
- `Approval Status: Pending Approval`.

### 4. Escrever `tasks.md`
Crie `.ai-works/<work>/tasks.md` quebrando o plano em tasks pequenas, ordenadas e verificáveis:
- Cada task deve referenciar os `AC-XX` que cobre, seus `Target Files` e o comando/teste de verificação.
- A última task (`T-FINAL`) deve sempre incluir `sdlc-verify` (`scope-guard` + `reviewer`) e execução da suíte completa.

### 5. Atualizar `session.md` e Acionar o Approval Gate
- Atualize `.ai-works/<work>/session.md` para `Current Phase: Approval Gate` e anexe no `## Interaction Log` os questionamentos objetivos de revisão/aprovação e toda resposta ou pedido de ajuste do usuário (*verbatim*).
- Apresente um resumo conciso do plano (abordagem, `Target Files`, estratégia AI-TDD, riscos e número de tasks) com links para `spec.md`, `plan.md` e `tasks.md`.
- **PARE** e pergunte explicitamente: *"Plano e spec prontos. Aprova o início da execução autônoma (`sdlc-implement`)?"*
- Só após o "sim" do usuário registre a resposta *verbatim* no `## Interaction Log`, marque `Approval Status: Approved` (com timestamp) e avance para `sdlc-implement`.
