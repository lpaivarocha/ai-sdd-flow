---
name: sdlc-verify
description: >-
  Auditoria pos-implementacao: SDD Light usa reviewer unico; SDD Full combina scope-guard (fast), testes completos e reviewer.
---

# Skill: `sdlc-verify` (Scope Guard, QA & Independent Review)

## Objetivo
Validar com rigor e baixo viés que a implementação respeita o `plan.md` aprovado, passa em todos os testes/builds e atende a 100% dos `Acceptance Criteria`, calibrando o uso de subagents à trilha do work (`SDD Light` vs. `SDD Full`).

## Passo a Passo

### 1. Atualizar Fase e Identificar Trilha
- Atualize `.ai-works/<work>/session.md` para `Current Phase: Verify`.
- Verifique `Track` em `.ai-works/<work>/plan.md` (`SDD Light` vs. `SDD Full`) e gere `git status --short` + `git diff --stat` / `git diff`.

### 2. Verificação Completa (Full Verification Commands)
Execute os **Final Verification Commands** definidos em `plan.md` (suíte completa de testes, lint, typecheck, build e `scan-secrets`).
- Se algum comando falhar, corrija e re-execute até ficar 100% verde.

### 3. Auditoria Independente (Calibrada por Trilha)
- **Se `SDD Light` (`<= 5` arquivos, sem mudança estrutural):**
  - **Dispense `scope-guard` separado** para economizar tokens.
  - Delegue em **1 única chamada** ao agent **`reviewer`** (`model_tier: reasoning`) passando `plan.md` (que já contém `Scope`, `AC-XX`, `Target Files` e `Tasks`) + diff real do Git, pedindo para auditar **escopo (`Target Files`), aderência aos ACs, qualidade real dos testes (AI-TDD), bugs, edge cases e segurança**.
- **Se `SDD Full` (`> 5` arquivos ou mudança estrutural):**
  1. Delegue ao **`scope-guard`** (`model_tier: fast`) passando `spec.md`, `plan.md` e o diff real do Git:
     - Se `FAIL` por **Critical Scope Drift**: reverta mudanças fora de escopo ou consulte o usuário.
     - Se `FAIL` por **Missing Acceptance Criteria**: retorne para `sdlc-implement` para fechar o gap com teste.
  2. Delegue ao **`reviewer`** (`model_tier: reasoning`) em contexto limpo para auditar qualidade dos testes, bugs sutis, edge cases, segurança e manutenibilidade.

**Tratamento de Findings:**
- Corrija todos os itens `Blocker` e `Major` encontrados, revalidando os testes após a correção.
- Avalie itens `Minor` se forem seguros e dentro do escopo; ignore `Nit` se gerar churn desnecessário.

### 4. Relatório Final de Verificação
Apresente ao usuário um resumo objetivo contendo:
- Veredito do `scope-guard` (em `SDD Full`) e do `reviewer` (e itens corrigidos)
- Resultado real dos testes/build/lint
- Marque `T-FINAL` como `[x]` em `## Tasks` de `plan.md` e sinalize que está pronto para **`sdlc-ship`**.
