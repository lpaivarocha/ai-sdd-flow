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
1. Leia `.ai-works/<work>/plan.md` e verifique `Approval Status: Approved`.
2. **Se NÃO estiver aprovado**, pare imediatamente e retorne ao **Approval Gate** de `sdlc-plan`.
3. **Proteção de Branch (`main`/`master`):** se o repositório Git já possui commits e a branch atual for `main` ou `master`, crie/troque automaticamente para `feature/<slug>` (usando o `<slug>` do work) antes de alterar qualquer arquivo (código ou testes). Se já estiver em uma branch `feature/*` ou `hotfix/*` dedicada, reutilize-a.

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
   - Rode o **Scoped Test Command** filtrando saída excessiva de terminal (evite despejar logs longos no contexto).
   - Só marque `- [x]` na checklist de `plan.md` após evidência real de passagem.

### 3. Disciplina de Escopo e Autonomia
- **Não interrompa o usuário** para perguntas triviais já cobertas pelo `plan.md` / `spec.md`.
- **PARE e consulte o usuário imediatamente** apenas se:
  - Descobrir um *blocker* técnico real (dependência ausente, credencial, bug externo).
  - Precisar alterar arquivos/comportamentos fora dos `Target Files` ou que conflitem com `Out of Scope` (`Scope Drift`).
  - Encontrar contradição real nos requisitos.

### 4. Higiene de Sessão Durante a Execução (`Milestone Flush`)
- Evite editar `session.md` a cada passo trivial. Aplique **Milestone Flush** (gravando em lote no `## Interaction Log` e atualizando `Resume Pointer <= 55 linhas`) apenas quando pausar por *blocker* / consulta de `Scope Drift` / nova instrução do usuário ou em um `checkpoint`.
- Ao concluir todas as tasks de código, avance automaticamente para **`sdlc-verify`**.
