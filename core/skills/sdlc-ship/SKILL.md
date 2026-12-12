---
name: sdlc-ship
description: >-
  Use esta skill apos sdlc-verify aprovado para preparar mensagem de commit/PR, atualizar documentacao viva (codebase-map.md e architecture.md), conferir higiene do Git e encerrar o work com sdlc-session close.
---

# Skill: `sdlc-ship` (Delivery & Living Memory)

## Objetivo
Fechar o ciclo de entrega com documentação viva atualizada, PR/commit rastreável aos `Acceptance Criteria` e encerramento limpo do work sem poluir o Git do projeto.

## Passo a Passo

### 1. Higiene de Git (Safety Check)
Execute `git status` e garanta que:
- **Nenhum arquivo de `.ai-works/`** aparece como *untracked* ou *staged*.
- Não existem arquivos temporários, segredos ou logs esquecidos.

### 2. Atualizar Memória Viva do Projeto (Somente se Necessário)
Verifique se o work alterou módulos, entrypoints, stack ou comandos principais:
- Se sim, atualize `docs/project/codebase-map.md` (mantendo **<= 150 linhas**) e `docs/project/architecture.md`.
- Se um novo `ADR` foi criado em `docs/adr/`, confirme que está com `Status: Accepted`.

### 3. Preparar Resumo de Entrega (Commit / Pull Request)
Gere um resumo pronto para uso contendo:
- **Conventional Commit suggestion** em Inglês (ex.: `feat(customer): add customer creation screen with validation`).
- **PR Description** em Português com termos técnicos em Inglês:
  - Resumo do problema e solução
  - Tabela de `Acceptance Criteria` atendidos
  - Evidências de verificação (testes, lint, build)
  - Riscos ou notas de rollout (se houver)
- *Importante:* só execute `git commit` ou `git push` se o usuário solicitar explicitamente.

### 4. Fechar Sessão e Work (`sdlc-session close`)
Execute o **Modo 3 (`close`)** da skill `sdlc-session` para:
- Registrar tempo real (`effort_minutes`) e estimativa de tokens (`tokens_estimated`).
- Encerrar o work (`Status: Closed`).
- Oferecer/executar o archive opcional para o repositório privado de histórico.

### 5. Retrospectiva Relâmpago (Melhoria Contínua)
Se durante o work surgiu algum erro repetível, convenção importante ou padrão reutilizável:
- Sugira em 1 a 2 linhas adicionar uma regra curta no `AGENTS.md` local ou evoluir uma skill usando **`sdlc-meta-author`**.
