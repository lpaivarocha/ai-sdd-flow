---
name: sdlc-verify
description: >-
  Use esta skill apos a implementacao para auditar Scope Drift (via agent scope-guard em modelo fast), rodar a suite completa de verificacao e executar Code Review independente (via agent reviewer em modelo reasoning).
---

# Skill: `sdlc-verify` (Scope Guard, QA & Independent Review)

## Objetivo
Validar com rigor e baixo viés que a implementação respeita o plano aprovado, passa em todos os testes/builds e atende a 100% dos `Acceptance Criteria` da `spec.md`.

## Passo a Passo

### 1. Atualizar Fase
Atualize `.ai-works/<work>/session.md` para `Current Phase: Verify`.

### 2. Verificação de Escopo (`scope-guard` — `model_tier: fast`)
Execute `git status --short` e `git diff --stat` (e `git diff` dos arquivos de código).
Delegue ao agent **`scope-guard`** (`model_tier: fast`) passando:
- `.ai-works/<work>/spec.md`
- `.ai-works/<work>/plan.md`
- `.ai-works/<work>/tasks.md`
- O diff real do Git

**Tratamento do Veredito:**
- Se `FAIL` por **Critical Scope Drift**: reverta mudanças fora de escopo ou consulte o usuário antes de prosseguir.
- Se `FAIL` por **Missing Acceptance Criteria**: retorne para `sdlc-implement` para fechar o gap com teste correspondente.

### 3. Verificação Completa (Full Verification Commands)
Execute os **Final Verification Commands** definidos em `plan.md` (suíte completa de testes, lint, typecheck e build).
- Se algum comando falhar, corrija e re-execute até ficar 100% verde.

### 4. Code Review Independente (`reviewer` — `model_tier: reasoning`)
Delegue ao agent **`reviewer`** (`model_tier: reasoning`) em contexto limpo para auditar:
- Conformidade com `spec.md` e qualidade dos testes (AI-TDD real, não asserts vazios).
- Bugs sutis, edge cases, segurança e manutenibilidade.

**Tratamento de Findings:**
- Corrija todos os itens `Blocker` e `Major` encontrados, revalidando os testes após a correção.
- Avalie itens `Minor` se forem seguros e dentro do escopo; ignore `Nit` se gerar churn desnecessário.

### 5. Relatório Final de Verificação
Apresente ao usuário um resumo objetivo contendo:
- Veredito do `scope-guard`
- Resultado real dos testes/build/lint
- Veredito do `reviewer` (e itens corrigidos)
- Marque `T-FINAL` como `[x]` em `tasks.md` e sinalize que está pronto para **`sdlc-ship`**.
