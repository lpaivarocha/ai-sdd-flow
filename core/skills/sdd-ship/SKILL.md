---
name: sdd-ship
description: >-
  Entrega segura: protecao de branch (PR para main), scan-secrets obrigatorio, docs vivas, resumo de commit/PR e sdd-session close.
---

# Skill: `sdd-ship` (Delivery & Living Memory)

## Objetivo
Fechar o ciclo de entrega com documentação viva atualizada, PR/commit rastreável aos `Acceptance Criteria` e encerramento limpo do work sem poluir o Git do projeto.

## Passo a Passo

### 1. Higiene de Git, Proteção de Branch e Varredura Forçada de Secrets (`Pre-Commit Security Gate`)
Antes de preparar qualquer commit/PR ou encerrar o work:
1. **Proteção de Branch (`<base-branch>`, `main`/`master`):** se não houver repositório Git inicializado, pule esta etapa sem erro e avise brevemente. Caso contrário, confirme a branch ativa (`git branch --show-current`) e a `Base Branch` em `plan.md` (padrão `main`/`master`): se o repositório já possui commits e a branch atual for `<base-branch>`, `main` ou `master`, **bloqueie** commit/push direto — crie/migre primeiro para `feature/<slug>` (features/melhorias) ou `hotfix/<slug>` (bugfixes) e direcione o envio via Pull Request para `<base-branch>`.
2. Execute obrigatoriamente a varredura de secrets nos arquivos candidatos a commit (`staged`, `modified` e `untracked`) usando o scanner determinístico do kit (`kitRoot` de `~/.ai-sdd-flow.json` ou o caminho local do kit):
   ```bash
   node <caminho-do-ai-sdd-flow>/scripts/install.mjs scan-secrets --target .
   ```
   *(Se o CLI não estiver acessível no ambiente, inspecione obrigatoriamente `git status --porcelain`, `git diff`, `git diff --cached` e o conteúdo dos arquivos `untracked` procurando `.ai-works/`, `.env*`, `*.pem`/`*.key`, blocos `PRIVATE KEY`, tokens/API keys, URIs com `user:pass@` e atribuições de `password`/`secret`/`token`.)*
3. **Gate de Bloqueio e Decisão do Usuário:** se **qualquer** suspeita for encontrada:
   - **PARE imediatamente** (não faça `git commit`/`push` nem rode `close` ainda).
   - Informe ao usuário cada ocorrência (`arquivo:linha` + tipo detectado) com o **valor sensível mascarado** (nunca exiba a senha/chave inteira em texto aberto).
   - Pergunte explicitamente ao usuário como proceder: **(a)** externalizar para variável de ambiente/remover o valor, **(b)** adicionar o arquivo ao `.gitignore`, ou **(c)** prosseguir por se tratar de falso-positivo/fixture fictícia confirmada. Registre o alerta e a decisão *verbatim* no `## Interaction Log` de `session.md`.

### 2. Revisar Documentação, `README.md` e Memória Viva do Projeto
Ao concluir qualquer tarefa que altere fluxo de uso, comandos/CLI, configuração, variáveis de ambiente, endpoints, arquitetura ou capacidades visíveis ao usuário, revise obrigatoriamente:
- **`README.md`:** instruções de setup, comandos, exemplos e capacidades visíveis ao usuário.
- **Memória viva (`docs/project/`):** `docs/project/overview.md`, `architecture.md` e `codebase-map.md` (mantendo **<= 150 linhas**).
- **Decisões e guias (`docs/`):** confirme `Status: Accepted` em ADRs criados em `docs/adr/` e atualize eventuais guias técnicos/API afetados.
- Se não houver impacto relevante em documentação, registre explicitamente: **"Docs revisadas — sem necessidade de atualização"**.

### 3. Entrega: Commit, Sync com `Base Branch`, Push e Criação do Pull Request
Monte o **Conventional Commit** (Inglês) e a **PR Description** (PT-BR com termos técnicos em Inglês: resumo, `Acceptance Criteria`, evidências de verificação e riscos). Se o Passo 2 alterou docs, reexecute `scan-secrets` antes do commit. Siga o **`Execution Mode`** de `plan.md` (se ausente, assuma `Supervised`):
- **`Autonomous`:** somente após `sdd-verify` aprovado e `scan-secrets` com `0` achados, execute com comandos simples (1 comando direto por chamada):
  1. `git add <arquivos-do-work>` + `git commit -m "<mensagem>"`.
  2. Se não houver remote `origin`, encerre no commit local e informe o usuário. Havendo `origin`, rode `git fetch origin <base-branch>` e `git rev-list --count HEAD..origin/<base-branch>`: se estiver atrás (`> 0`), execute `git merge --no-edit origin/<base-branch>` (em caso de conflito, **PARE** imediatamente e informe o usuário; se integrar commits novos, reexecute os testes antes de subir).
  3. Execute `git push -u origin <branch>` e crie o PR de forma não-interativa com **`gh pr create --base <base-branch> --title "<titulo>" --body-file <arquivo>`** (ou `--body "<resumo>"`), devolvendo o link do PR criado. *(Se `gh` não estiver instalado/autenticado, conclua o push e devolva o link direto de criação do PR.)*
- **`Supervised`:** apresente o resumo de commit/PR e peça confirmação explícita antes de executar `git commit`, sync/merge, `git push` ou `gh pr create --base <base-branch>`.

### 4. Fechar Sessão e Work (`sdd-session close`)
Execute o **Modo 3 (`close`)** da skill `sdd-session` para:
- Registrar tempo real (`effort_minutes`) e estimativa de tokens (`tokens_estimated`).
- Encerrar o work (`Status: Closed`).
- Oferecer/executar o archive opcional para o repositório privado de histórico.

### 5. Retrospectiva Relâmpago (Melhoria Contínua)
Se durante o work surgiu algum erro repetível, convenção importante ou padrão reutilizável:
- Sugira em 1 a 2 linhas adicionar uma regra curta no `AGENTS.md` local ou evoluir uma skill usando **`sdd-meta-author`**.
