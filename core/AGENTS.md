# AI SDD Flow — Core Rules (`AGENTS.md`)

Metodologia **AI-SDD (Spec-Driven Development)** previsível, testável e econômica em tokens.

## 1. Idioma
- Explicações, planos e docs em **PT-BR**; código, commits, arquivos, skills, agents e conceitos técnicos em **Inglês**.

## 2. Triagem (3 Trilhas)
- **Fast-Track (`<= 2` arquivos, baixo risco):** confirmar → branch `hotfix/<slug>`/`feature/<slug>` → ajuste mínimo + teste → revisar docs/README se mudar uso/comandos/config → `scan-secrets` → PR (sem `.ai-works/` nem subagents).
- **SDD Light (`3–5` arquivos, sem mudança estrutural):** `.ai-works/<YYYYMMDD-slug>/plan.md` (`Scope`, `AC-XX`, `Target Files`, `Tasks`) + `session.md` → **Approval Gate** → `sdd-implement` → `sdd-verify` (só `reviewer`) → `sdd-ship`.
- **SDD Full (`> 5` arquivos ou mudança estrutural):** `sdd-init` (se faltar) → `sdd-spec` → `sdd-plan` (`Tasks` em `plan.md`) → **Approval Gate** → `sdd-implement` → `sdd-verify` (`scope-guard` + `reviewer`) → `sdd-ship`.

## 3. Intake Gate & Bootstrap
Em prompts espontâneos `SDD Light`/`SDD Full` (sem pedido explícito de work):
- **Nunca crie `.ai-works/` silenciosamente.**
- Sem `docs/project/codebase-map.md` nem `.ai-works/`: proponha `sdd-init` (ou `Fast-Track`).
- Com `.ai-works/`: cheque works `Active`/`Paused` em `.ai-works/*/session.md` e proponha em 2–3 linhas: (1) abrir `<YYYYMMDD-slug>`, (2) retomar work aberto (`sdd-session`), ou (3) `Fast-Track`.

## 4. Modos & Approval Gate
- **Discovery (`sdd-spec`, `sdd-plan`):** interativo, **proibido alterar código de produção**; pare no **Approval Gate** e exija aprovação explícita antes de implementar.
- **Autonomous (`sdd-implement`):** só após aprovação; execute `plan.md` dentro dos `Target Files`; interrompa apenas por *blocker* real, decisão imprevista ou `Scope Drift`.

## 5. AI-TDD & Evidência Real
- Todo `Acceptance Criterion` exige verificação (`unit`, `integration`, `contract` ou `build`).
- Siga **Test → Implement → Verify**; nunca conclua uma task sem execução real comprovada.

## 6. Economia de Tokens & Model Tiering
- Leia primeiro `docs/project/codebase-map.md` e, em retomadas, apenas **linhas 1–55** de `session.md` + `plan.md`.
- Rode **Scoped Tests** durante a execução; suíte completa só no `sdd-verify`.
- Use `fast` (`explorer`, `scope-guard`) para exploração/escopo e `reasoning` (`architect`, `reviewer`) só onde agrega valor.

## 7. Higiene de Repositório e Segurança
- Nunca versione `.ai-works/` (`.gitignore`); mantenha `docs/project/codebase-map.md` `<= 150` linhas.
- **Branch & PR Workflow:** nunca faça commit nem push direto em `main`/`master` (única exceção: 1º commit inicial em repositório vazio sem commits). Antes de alterar código, se estiver em `main`/`master`, crie automaticamente `feature/<slug>` (para features/melhorias) ou `hotfix/<slug>` (para bugfixes) e integre na `main` via Pull Request.
- **Mandatory Pre-Commit Secret Scan:** ao encerrar um work ou antes de qualquer commit (`sdd-ship`), escaneie arquivos `staged`, `modified` e `untracked` contra secrets, senhas, tokens, chaves privadas ou `.env`. Se achar algo, **pare**, informe mascarado e aguarde decisão do usuário.
