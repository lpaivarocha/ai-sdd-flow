---
name: sdlc-implement
description: >-
  Use esta skill somente apos o Approval Gate para executar tasks.md em modo autonomo dentro do plano aprovado, aplicando AI-TDD (Test -> Implement -> Verify) com testes escopados e economia de tokens.
---

# Skill: `sdlc-implement` (Autonomous Execution & AI-TDD)

## Objetivo
Executar o plano aprovado com máxima autonomia, qualidade determinística (AI-TDD) e aderência estrita ao escopo definido em `plan.md`.

## Pré-Condição Obrigatória (Gate Check)
Antes de alterar qualquer arquivo:
1. Leia `.ai-works/<work>/plan.md` e verifique `Approval Status: Approved`.
2. **Se NÃO estiver aprovado**, pare imediatamente e retorne ao **Approval Gate** de `sdlc-plan`.
3. **Proteção de Branch (`main`/`master`):** se o repositório Git já possui commits e a branch atual for `main` ou `master`, crie/troque automaticamente para `feature/<slug>` (usando o `<slug>` do work) antes de alterar qualquer arquivo (código ou testes). Se já estiver em uma branch `feature/*` ou `hotfix/*` dedicada, reutilize-a.

## Passo a Passo

### 1. Carregamento Cirúrgico de Contexto (Economia de Tokens)
- Leia apenas: `docs/project/codebase-map.md`, `.ai-works/<work>/plan.md`, `.ai-works/<work>/tasks.md`, `.ai-works/<work>/session.md` e os `Target Files` da task atual.
- Atualize `session.md` para `Current Phase: Implement`.

### 2. Loop Autônomo Task a Task (`AI-TDD`)
Para cada task pendente em `tasks.md`:
1. **Design / Write Test First (`Red`):**
   - Escreva ou atualize o teste que comprova o `Acceptance Criterion` da task (unit, integration ou contract).
   - Se o código alvo não for testável, extraia primeiro a lógica pura para uma unidade testável dentro do escopo.
   - Execute o **Scoped Test Command** e confirme a falha esperada (quando se trata de comportamento novo ou bugfix).
2. **Implement Minimal Code (`Green`):**
   - Implemente o código mínimo, limpo e idiomaticamente consistente com o projeto, respeitando os `Target Files`.
   - Mantenha código, variáveis e identificadores em **Inglês**.
3. **Verify with Real Evidence (`Refactor & Check`):**
   - Rode o **Scoped Test Command** filtrando saída excessiva de terminal (evite despejar logs longos no contexto).
   - Só marque `- [x]` em `tasks.md` após evidência real de passagem.

### 3. Disciplina de Escopo e Autonomia
- **Não interrompa o usuário** para perguntas triviais já cobertas por `spec.md` / `plan.md`.
- **PARE e consulte o usuário imediatamente** apenas se:
  - Descobrir um *blocker* técnico real (dependência ausente, credencial, bug externo).
  - Precisar alterar arquivos/comportamentos fora dos `Target Files` ou que conflitem com `Out of Scope` (`Scope Drift`).
  - Encontrar contradição real nos requisitos.

### 4. Higiene de Sessão Durante a Execução
- A cada bloco relevante (ou se a conversa ficar longa), atualize o `Resume Pointer` de `session.md` (mantendo o cabeçalho operacional `<= 55` linhas) para garantir retomada limpa caso a sessão seja interrompida.
- Sempre que pausar para consultar o usuário (*blocker*, `Scope Drift`, contradição) ou receber uma nova instrução durante a execução, anexe em `## Interaction Log` de `session.md` o questionamento objetivo da IA e o prompt/resposta *verbatim* do usuário.
- Ao concluir todas as tasks de código, avance automaticamente para **`sdlc-verify`**.
