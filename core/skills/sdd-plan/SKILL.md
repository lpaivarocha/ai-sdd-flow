---
name: sdd-plan
description: >-
  Elabora plan.md unificado (Target Files, AI-TDD e Tasks) para SDD Light ou SDD Full, ADRs necessarios e para no Approval Gate.
---

# Skill: `sdd-plan` (Technical Plan, Tasks & Approval Gate)

## Objetivo
Traduzir os requisitos em um `plan.md` unificado (com `Target Files`, estratégia `AI-TDD` e checklist `## Tasks`), encerrando obrigatoriamente no **Approval Gate** antes de iniciar qualquer alteração de código.

## Regras Rígidas deste Modo
- **Proibido alterar código de produção** durante `sdd-plan`.
- **Native Tools First (Baixo Atrito):** durante o modo `Discovery / Plan`, priorize ferramentas nativas de leitura/busca de arquivos da IDE e evite comandos de terminal/Git desnecessários (`date`, `cat`, `grep`, `git status`/`git branch`) antes do `Approval Gate`.
- **Approval Gate Obrigatório:** nunca iniciar `sdd-implement` sem aprovação explícita do usuário após apresentar `plan.md`.

## Passo a Passo

### 1. Ler Contexto Mínimo e Definir Trilha (`SDD Light` vs. `SDD Full`)
- Leia `docs/project/codebase-map.md`, `docs/project/architecture.md` e `.ai-works/<work>/spec.md` (quando existir).
- **`SDD Light` (`3–5` arquivos, baixo/médio risco, sem mudança estrutural):** dispensa `spec.md` separado e `architect`; faça uma rodada curta de perguntas se `Scope`/`AC-XX` estiverem ambíguos, preencha `Scope & Acceptance Criteria` direto no `plan.md` e inicialize `session.md` (`Started At`, `Orchestrator (Platform / Model)` e prompt inicial via *Milestone Flush*). Se criar/redesenhar tela de UI sem Figma/print pronto, sugira (opcional, sem bloquear) validar um protótipo HTML em `.ai-works/<work>/scratch/mockup-<tela>.html` seguindo `references/ui-mockup-guide.md`.
- **`SDD Full` (`> 5` arquivos ou mudança estrutural):** use `spec.md` existente e delegue ao **`architect`** (`model_tier: reasoning`) apenas quando houver trade-off estrutural relevante. **Anti-Telefone Sem Fio:** passe sempre os caminhos dos arquivos no disco e nunca substitua artefatos por resumos. Se houver decisão arquitetural duradoura, crie um `ADR` em `docs/adr/XXXX-titulo-em-ingles.md`.
- Se precisar inspecionar contratos/interfaces existentes, delegue uma consulta pontual ao **`explorer`** (`model_tier: fast`).

### 2. Escrever `plan.md` Unificado (com `## Tasks`)
Crie `.ai-works/<work>/plan.md` contendo:
- **Track:** `SDD Light` | `SDD Full`, **UI Mockup Reference:** `None` *(ou `./scratch/mockup-<tela>.html` aprovado)*, **Base Branch:** `main` *(ou definida pelo usuário)*, **Execution Mode:** `Pending` e `Approval Status: Pending Approval`.
- **Scope & Acceptance Criteria** *(inline apenas em `SDD Light`)*.
- **Technical Approach** claro e enxuto, garantindo **Design for Testability (AI-TDD)**.
- **Target Files (Scope Contract):** tabela exata (`CREATE`, `MODIFY`, `DELETE`, `TEST`).
- **AI-TDD & Verification Strategy:** **Scoped Test Command** e **Final Verification Commands**.
- **Tasks (Checklist Executável):** tasks pequenas e ordenadas (`T-01`, `T-02`...) referenciando `AC-XX`, `Target Files`, `Deps: none | T-XX` (para sinalizar raias paralelas em frentes independentes no `SDD Full`, mantendo execução sequencial onde houver dependência) e verificação; `T-FINAL` deve incluir `sdd-verify` (`reviewer` em `SDD Light`; `scope-guard` + `reviewer` em `SDD Full`) e verificação completa.
- **Risks & Mitigations.**

### 3. Atualizar `session.md` e Acionar o Approval Gate
- Atualize `.ai-works/<work>/session.md` para `Current Phase: Approval Gate`.
- Apresente um resumo conciso do plano (trilha, abordagem, `Target Files`, estratégia AI-TDD, riscos e tasks) com links para `plan.md` (e `spec.md`, se `SDD Full`).
- **PARE** e pergunte explicitamente ao usuário, além da aprovação do plano, a **`Base Branch`** de onde partir (padrão `main`/`master`, ou outra branch que o usuário escolher) e qual **`Execution Mode`** deseja usar na execução:
  - **`Autonomous` (Recomendado / Baixo Atrito):** executa o plano aprovado com autonomia e comandos simples *Always-Allow Friendly*, interrompendo só em *blocker* real ou `Scope Drift`.
  - **`Supervised` (Passo a Passo):** confirma com o usuário antes de etapas sensíveis (criação de branch, comandos externos ou transição entre blocos de tasks).
- Só após o "sim" do usuário registre `Base Branch`, `Execution Mode` e `Approval Status: Approved` (com timestamp) no `plan.md`, aplique **Milestone Flush** no `## Interaction Log` e avance para `sdd-implement`.
