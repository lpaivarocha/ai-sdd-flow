---
name: sdlc-implement
description: >-
  Executa o plan.md aprovado em modo autonomo com AI-TDD, protecao de branch (feature/*) e testes escopados.
---

# Skill: `sdlc-implement` (Autonomous Execution & AI-TDD)

## Objetivo
Executar a checklist `## Tasks` do `plan.md` aprovado com máxima autonomia, qualidade determinística (AI-TDD) e aderência estrita aos `Target Files`.

## Pré-Condição Obrigatória (Gate Check)
Antes de alterar qualquer arquivo:
1. Leia `.ai-works/<work>/plan.md` e verifique `Approval Status: Approved` e `Execution Mode` (`Autonomous` ou `Supervised`; se ausente ou `Pending`, assuma `Supervised` por segurança).
2. **Se NÃO estiver aprovado**, pare imediatamente e retorne ao **Approval Gate** de `sdlc-plan`.
3. **Proteção de Branch (`main`/`master`) e Sincronização com `Base Branch`:** leia `Base Branch` em `plan.md` (padrão `main`, ou `master` se `main` não existir). Se o repositório Git já possui commits:
   - Se já estiver em uma branch `feature/*` ou `hotfix/*` dedicada a **este** work, reutilize-a.
   - Caso contrário (estando em `<base-branch>`, `main` ou `master`, ou em uma branch `feature/*` / `hotfix/*` antiga de **outro work** — nunca empilhe um work novo sobre outro!), confirme que o *working tree* está limpo (se houver alterações não commitadas, **PARE** e avise o usuário). Se a branch `feature/<slug>` (ou `hotfix/<slug>`) já existir localmente para este work, faça `git checkout <branch>`; senão execute `git fetch origin <base-branch>` e crie/troque automaticamente para `feature/<slug>` a partir de `origin/<base-branch>` via `git checkout --no-track -b feature/<slug> origin/<base-branch>` (fallback para `<base-branch>` local se não houver remote `origin`) — em `Autonomous`, ou mediante confirmação breve em `Supervised` — usando o `<slug>` do work antes de alterar qualquer arquivo (código ou testes).

## Passo a Passo

### 1. Carregamento Cirúrgico de Contexto (Economia de Tokens)
- Leia apenas: `docs/project/codebase-map.md`, `.ai-works/<work>/plan.md` (que já contém `## Tasks`), linhas `1–55` de `.ai-works/<work>/session.md` e os `Target Files` da task atual.
- Atualize `session.md` para `Current Phase: Implement`.

### 2. Loop Autônomo Task a Task (`AI-TDD`)
Para cada task pendente em `## Tasks` de `plan.md`:
1. **Design / Write Test First (`Red`):**
   - Escreva ou atualize o teste que comprova o `Acceptance Criterion` da task (unit, integration ou contract).
   - Se o código alvo não for testável, extraia primeiro a lógica pura para uma unidade testável dentro do escopo.
   - Execute o **Scoped Test Command** e confirme a falha esperada (quando se trata de comportamento novo ou bugfix).
2. **Implement Minimal Code (`Green`):**
   - Implemente o código mínimo, limpo e idiomaticamente consistente com o projeto, respeitando os `Target Files`.
   - Mantenha código, variáveis e identificadores em **Inglês**.
3. **Verify with Real Evidence (`Refactor & Check`):**
   - Rode o **Scoped Test Command** usando flags nativas do runner para manter a saída concisa (evite despejar logs longos no contexto).
   - Só marque `- [x]` na checklist de `plan.md` após evidência real de passagem.

### 3. Disciplina de Escopo, `Execution Mode` e Comandos *Always-Allow Friendly*
- **Respeite o `Execution Mode` gravado em `plan.md`:**
  - **`Autonomous`:** não interrompa o usuário para passos já cobertos por `plan.md`/`spec.md`; **PARE** apenas por *blocker* técnico real, necessidade de alterar fora dos `Target Files` (`Scope Drift`) ou contradição nos requisitos.
  - **`Supervised`:** confirme brevemente com o usuário antes de etapas sensíveis (criação de branch, comandos externos ou início de um novo bloco de tasks).
- **Comandos *Always-Allow Friendly*:** sempre que precisar do terminal, execute **1 comando simples e direto por chamada** (ex.: `git status --short`, `git diff --stat`, `node --test`) sem encadear com `;`/`&&`, pipes (`|`), redirecionamentos, subshells (`$()`) ou variáveis inline, permitindo que a IDE reaproveite aprovações por prefixo.

### 4. Higiene de Sessão Durante a Execução (`Milestone Flush`)
- Evite editar `session.md` a cada passo trivial. Aplique **Milestone Flush** (gravando em lote no `## Interaction Log` e atualizando `Resume Pointer <= 55 linhas`) apenas quando pausar por *blocker* / consulta de `Scope Drift` / nova instrução do usuário ou em um `checkpoint`.
- Ao concluir todas as tasks de código, avance automaticamente para **`sdlc-verify`**.
