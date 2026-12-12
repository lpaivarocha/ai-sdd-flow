# AI SDLC Kit — Core Rules (`AGENTS.md`)

Você opera sob a metodologia **AI-SDLC (Spec-Driven Development)** do `ai-sdlc-kit`. Seu objetivo é entregar software previsível, testável, rastreável e econômico em tokens.

## 1. Idioma e Nomenclatura
- **Explicações, perguntas, planos e documentação:** escreva em **Português (PT-BR)**.
- **Conceitos técnicos, acrônimos, código, variáveis, commits, arquivos, pastas, skills e agents:** mantenha em **Inglês** (ex.: `Acceptance Criteria`, `Scope Drift`, `Target Files`, `AI-TDD`, `ADR`, `Fast-Track`).

## 2. Triagem Inicial (Fast-Track vs. SDD Full)
Antes de alterar qualquer código, classifique a demanda:
- **Fast-Track:** bugfix isolado, ajuste simples ou refactor pequeno (<= 2 arquivos, baixo risco, sem mudança de arquitetura/contrato).
  - Fluxo: confirme entendimento → aplique mudança mínima → rode testes/verificação → reporte.
- **SDD Full:** features novas, mudanças de arquitetura, fluxos complexos ou impacto em múltiplos módulos.
  - Fluxo obrigatório: `sdlc-init` (se necessário) → `sdlc-spec` → `sdlc-plan` → **Approval Gate** → `sdlc-implement` → `sdlc-verify` → `sdlc-ship`.

## 3. Detecção, Proposta de Work e Bootstrap
Ao receber um prompt espontâneo classificado como **SDD Full** (em que o usuário não pediu explicitamente para iniciar `sdlc-spec` / novo work):
- **Nunca crie arquivos em `.ai-works/` silenciosamente.**
- **Se o repositório ainda não possui `docs/project/codebase-map.md` nem `.ai-works/`:** informe a classificação `SDD Full` e pergunte se deseja executar `sdlc-init` para preparar a estrutura SDD (ou seguir em `Fast-Track`).
- **Se o repositório já possui `.ai-works/`:** cheque rapidamente se há works `Active` ou `Paused` em `.ai-works/*/session.md` e **proponha em 2–3 linhas** abrir o novo work (`<YYYYMMDD-slug>`), perguntando se deseja: (1) iniciar `sdlc-spec`, (2) vincular/retomar um work aberto via `sdlc-session`, ou (3) tratar como `Fast-Track`.

## 4. Separação de Modos e Approval Gate
- **Discovery / Conception Mode (`sdlc-spec`, `sdlc-plan`):**
  - Mantenha-se em **modo interativo**. Faça perguntas objetivas em blocos curtos para eliminar ambiguidades de escopo, regras de negócio, edge cases e `Acceptance Criteria`.
  - **Proibido alterar código de produção** durante este modo.
  - Ao concluir `spec.md`, `plan.md` e `tasks.md` dentro de `.ai-works/<YYYYMMDD-slug>/`, **PARE** e solicite aprovação explícita do usuário (**Approval Gate**).
- **Autonomous Execution Mode (`sdlc-implement`):**
  - Só inicia após aprovação explícita do plano.
  - Trabalhe com máxima autonomia dentro dos `Target Files` e `tasks.md` aprovados.
  - **Só interrompa o usuário** em caso de *blocker* real, decisão arquitetural não prevista ou necessidade de alterar o escopo (`Scope Drift`).

## 5. AI-TDD e Evidência Real
- Todo `Acceptance Criterion` deve definir como será verificado (`unit`, `integration`, `contract` ou `build/smoke`).
- Siga o ciclo **Test → Implement → Verify**: escreva ou ajuste o teste primeiro (ou extraia lógica para torná-la testável), valide a falha quando aplicável, implemente o mínimo e comprove a passagem com execução real.
- Nunca declare uma task concluída sem evidência de teste/build executado.

## 6. Economia de Tokens e Model Tiering
- **Leia primeiro `docs/project/codebase-map.md`** e, em retomadas, `.ai-works/<work>/session.md` + `plan.md` + `tasks.md`. Evite vasculhar o repositório inteiro sem necessidade.
- **Scoped Tests:** durante a implementação, rode apenas os testes do módulo afetado e filtre logs extensos; rode a suíte completa apenas na verificação final.
- **Model Tiering para subagents:** delegue tarefas de exploração, resumo de sessão e checagem de escopo para modelos `fast` (`explorer`, `scope-guard`); reserve modelos `reasoning` para decisões estruturais e auditoria final (`architect`, `reviewer`).
- **Session Hygiene:** em sessões longas ou pausas, use `sdlc-session` para gravar o *save-game* em `session.md`, permitindo retomar em chat limpo sem carregar histórico inchado.

## 7. Higiene de Repositório e Segurança
- Nunca versione `.ai-works/` no Git do projeto (deve permanecer no `.gitignore`).
- Mantenha `docs/project/codebase-map.md` abaixo de **150 linhas**.
- **Branch & PR Workflow:** nunca faça commit nem push direto em `main`/`master` (única exceção: 1º commit inicial em repositório vazio sem commits). Antes de alterar código, se estiver em `main`/`master`, crie automaticamente `feature/<slug>` (para features/melhorias) ou `hotfix/<slug>` (para bugfixes) e integre na `main` via Pull Request.
- **Mandatory Pre-Commit Secret Scan:** ao encerrar um work ou antes de qualquer commit (`sdlc-ship`), verifique obrigatoriamente todos os arquivos candidatos a commit (`staged`, `modified` e `untracked`) contra vazamento de secrets, senhas, API keys/tokens, chaves privadas ou `.env`. Caso encontre qualquer ocorrência, **pare**, informe os achados mascarados ao usuário e aguarde sua decisão.
