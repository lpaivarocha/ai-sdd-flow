---
name: sdlc-session
description: >-
  Save-game (checkpoint), retomada economica em chat limpo (resume linhas 1-55) e close com metricas, modelos usados e archive.
---

# Skill: `sdlc-session` (Save-Game, Resume & Close)

## Objetivo
Garantir continuidade perfeita entre sessões e IDEs (Antigravity, GitHub Copilot, Claude Code) reduzindo o consumo de tokens em conversas longas e registrando esforço real, modelos utilizados e histórico literal do usuário.

## Regra Transversal: `Milestone Flush` no `Interaction Log`
Para não gastar tool calls editando `session.md` a cada pergunta curta, anexe interações acumuladas em lote (**Milestone Flush**) nos **4 marcos naturais** — (1) abertura do work (`Spec`/`SDD Light`), (2) saída do `Approval Gate`, (3) `checkpoint`/`pause` ou *blocker*, e (4) `close` (`sdlc-ship`) — sempre preservando prompts/respostas do usuário *verbatim* e questionamentos da IA em bullets objetivos.

## Modos de Operação

### Modo 1: `checkpoint` / `pause` (Salvar Estado Atual)
Use ao encerrar o expediente, trocar de IDE ou quando o histórico do chat ficar longo:
1. Use o timestamp atual já disponível no contexto da IDE (recorra a `date` / `Get-Date` no terminal apenas se o contexto não informar data/hora).
2. Feche a linha ativa em `Session History` preenchendo `Ended At`, `Effort (min)`, `Orchestrator (Platform / Model)`, `Subagents & Models` acionados (ex.: `explorer (fast), reviewer (reasoning)` ou `None`) e um resumo de 1 linha.
3. Atualize o **`Resume Pointer`** mantendo todo o cabeçalho operacional (acima de `---` / `## Interaction Log`) em **<= 55 linhas** (`Last Completed`, `Next Immediate Action`, `Active Blockers`, `Key Decisions & Rejected Hypotheses`).
4. Execute **Milestone Flush** em **`## Interaction Log`** (rodapé *append-only*) com quaisquer prompts/respostas *verbatim* e questionamentos objetivos ainda pendentes.
5. Atualize `Status: Paused` (se pausando) e garanta que a checklist `## Tasks` em `plan.md` reflete o estado real.
6. Informe: *"Checkpoint salvo em `.ai-works/<work>/session.md`. Você já pode abrir um chat limpo e dizer: `retome o work <work-id>`."*

### Modo 2: `resume` (Retomar Work em Chat Limpo)
Use quando o usuário pedir para continuar um work existente:
1. Localize `.ai-works/<work>/` (se o ID não foi informado, liste os works com `Status: Active` ou `Paused` em `.ai-works/`).
2. **Leitura Cirúrgica (Economia de Tokens):** leia **apenas**:
   - `docs/project/codebase-map.md` (se existir)
   - As **linhas 1–55** (cabeçalho operacional) de `.ai-works/<work>/session.md` — expanda apenas até alcançar o separador `## Interaction Log` se necessário, e consulte o `Interaction Log` **somente sob demanda** para auditar uma decisão específica
   - `.ai-works/<work>/plan.md` (que já inclui `## Tasks`)
   *(Leia `spec.md` apenas se existir e for necessário para a fase atual.)*
3. Use o timestamp atual do contexto da IDE (ou `date`/`Get-Date` apenas se indisponível), adicione nova linha em `Session History` (`Started At`, `Orchestrator (Platform / Model)`, `Subagents & Models`) e mude `Status: Active`.
4. Apresente um resumo de 3–5 linhas confirmando onde parou e qual o próximo passo imediato, e continue da fase correspondente.

### Modo 3: `close` (Fechar Sessão e Encerrar Work)
Use ao concluir a entrega (`sdlc-ship`) ou encerrar um work:
1. Use o timestamp atual do contexto da IDE (ou `date`/`Get-Date` apenas se indisponível) e feche a linha ativa de `Session History` (incluindo `Orchestrator (Platform / Model)` e `Subagents & Models`).
2. Calcule **`Total Real Effort (effort_minutes)`** somando todos os blocos de `Session History`.
3. Preencha **`Estimated Tokens (tokens_estimated)`** (explicitamente marcado como estimativa heurística), deixe **`Actual Tokens (tokens_actual, opcional)`** pronto e consolide **`Models Used (Orchestrator & Subagents)`** listando todos os modelos utilizados pelo orquestrador e pelos subagents no work.
4. Aplique **Milestone Flush** final no **`## Interaction Log`** (incluindo eventuais alertas de `scan-secrets` / decisões de `Verify` e `Ship`), e atualize `Status: Closed` e `Current Phase: Done` em `session.md` (e `Status: Completed` em `spec.md`, se existir).
5. **Archive Opcional:** se houver `archiveRepo` configurado (ou se o usuário desejar), execute:
   ```bash
   node <caminho-do-ai-sdlc-kit>/scripts/install.mjs archive --work ".ai-works/<work-id>" --archive-repo "<caminho-archive-repo>"
   ```
   Registre o caminho em `Archived To`.
