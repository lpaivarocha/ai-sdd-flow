---
name: sdlc-ship
description: >-
  Use esta skill apos sdlc-verify aprovado para preparar mensagem de commit/PR, atualizar documentacao viva (codebase-map.md e architecture.md), conferir higiene do Git e encerrar o work com sdlc-session close.
---

# Skill: `sdlc-ship` (Delivery & Living Memory)

## Objetivo
Fechar o ciclo de entrega com documentação viva atualizada, PR/commit rastreável aos `Acceptance Criteria` e encerramento limpo do work sem poluir o Git do projeto.

## Passo a Passo

### 1. Higiene de Git, Proteção de Branch e Varredura Forçada de Secrets (`Pre-Commit Security Gate`)
Antes de preparar qualquer commit/PR ou encerrar o work:
1. **Proteção de Branch (`main`/`master`):** se não houver repositório Git inicializado, pule esta etapa sem erro e avise brevemente. Caso contrário, confirme a branch ativa (`git branch --show-current`): se o repositório já possui commits e a branch atual for `main` ou `master`, **bloqueie** commit/push direto — crie/migre primeiro para `feature/<slug>` (features/melhorias) ou `hotfix/<slug>` (bugfixes) e direcione o envio via Pull Request para a branch principal (`main`/`master`).
2. Execute obrigatoriamente a varredura de secrets nos arquivos candidatos a commit (`staged`, `modified` e `untracked`) usando o scanner determinístico do kit (`kitRoot` de `~/.ai-sdlc-kit.json` ou o caminho local do kit):
   ```bash
   node <caminho-do-ai-sdlc-kit>/scripts/install.mjs scan-secrets --target .
   ```
   *(Se o CLI não estiver acessível no ambiente, inspecione obrigatoriamente `git status --porcelain`, `git diff`, `git diff --cached` e o conteúdo dos arquivos `untracked` procurando `.ai-works/`, `.env*`, `*.pem`/`*.key`, blocos `PRIVATE KEY`, tokens/API keys, URIs com `user:pass@` e atribuições de `password`/`secret`/`token`.)*
3. **Gate de Bloqueio e Decisão do Usuário:** se **qualquer** suspeita for encontrada:
   - **PARE imediatamente** (não faça `git commit`/`push` nem rode `close` ainda).
   - Informe ao usuário cada ocorrência (`arquivo:linha` + tipo detectado) com o **valor sensível mascarado** (nunca exiba a senha/chave inteira em texto aberto).
   - Pergunte explicitamente ao usuário como proceder: **(a)** externalizar para variável de ambiente/remover o valor, **(b)** adicionar o arquivo ao `.gitignore`, ou **(c)** prosseguir por se tratar de falso-positivo/fixture fictícia confirmada. Registre o alerta e a decisão *verbatim* no `## Interaction Log` de `session.md`.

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
