---
name: sdlc-session
description: >-
  Use esta skill para salvar checkpoint (pause/save-game), retomar um work em chat limpo (resume, inclusive de outra IDE) ou encerrar uma sessao/work (close) registrando tempo real de esforco, estimativa de tokens e archive opcional.
---

# Skill: `sdlc-session` (Save-Game, Resume & Close)

## Objetivo
Garantir continuidade perfeita entre sessões e entre ferramentas (Antigravity, GitHub Copilot, Claude Code) enquanto reduz drasticamente o consumo de tokens de conversas longas.

## Modos de Operação

### Modo 1: `checkpoint` / `pause` (Salvar Estado Atual)
Use quando for encerrar o expediente, trocar de ferramenta ou perceber que o histórico do chat ficou longo:
1. Obtenha o timestamp real atual do sistema (`date` / `Get-Date`).
2. Calcule os minutos reais decorridos desde `Started At` da linha atual em `Session History` e preencha `Ended At`, `Effort (min)` e um resumo de 1 linha.
3. Atualize o bloco **`Resume Pointer`** em `.ai-works/<work>/session.md` mantendo todo o cabeçalho operacional (acima de `---` / `## Interaction Log`) enxuto (**<= 55 linhas**):
   - `Last Completed`: última task ou marco concluído.
   - `Next Immediate Action`: próximo passo exato (com arquivo/task).
   - `Active Blockers`: lista de impedimentos ou `None`.
   - `Key Decisions & Rejected Hypotheses`: decisões tomadas e caminhos já descartados (evita retrabalho na retomada).
4. Anexe de forma *append-only* em **`## Interaction Log`** (no rodapé de `session.md`) quaisquer prompts/respostas do usuário (*verbatim*) e questionamentos objetivos da IA ainda não registrados.
5. Atualize `Status: Paused` (se estiver pausando) e garanta que `tasks.md` reflete o estado real.
6. Informe ao usuário: *"Checkpoint salvo em `.ai-works/<work>/session.md`. Você já pode abrir um chat novo limpo e dizer: `retome o work <work-id>`."*

### Modo 2: `resume` (Retomar Work em Chat Limpo)
Use quando o usuário pedir para continuar um work existente:
1. Localize `.ai-works/<work>/` (se o usuário não especificou o ID, liste os works com `Status: Active` ou `Paused` em `.ai-works/`).
2. **Leitura Cirúrgica (Economia de Tokens):** leia **apenas**:
   - `docs/project/codebase-map.md` (se existir)
   - As **linhas 1–55** (cabeçalho operacional) de `.ai-works/<work>/session.md` — expanda apenas até alcançar o separador `## Interaction Log` se necessário, e consulte o `Interaction Log` **somente sob demanda** para auditar uma decisão específica
   - `.ai-works/<work>/plan.md`
   - `.ai-works/<work>/tasks.md`
   *(Leia `spec.md` apenas se necessário para a fase atual.)*
3. Capture o timestamp real do sistema, adicione uma nova linha em `Session History` (`Started At`, plataforma/modelo atual) e mude `Status: Active`.
4. Apresente um resumo de 3 a 5 linhas confirmando onde parou e qual o próximo passo imediato, e continue da fase correspondente.

### Modo 3: `close` (Fechar Sessão e Encerrar Work)
Use ao concluir a entrega (`sdlc-ship`) ou encerrar um work:
1. Capture o timestamp real de encerramento e feche a linha ativa de `Session History`.
2. Calcule **`Total Real Effort (effort_minutes)`** somando todos os blocos reais de `Session History`.
3. Calcule uma **`Estimated Tokens (tokens_estimated)`** transparente e honesta (explicitamente marcada como *estimativa*):
   - Heurística prática: estime a partir do número de sessões/turnos, volume aproximado de artefatos + `Target Files` lidos/editados e tamanho do `git diff` (ex.: `~1 token ≈ 4 chars`, multiplicado por fator de leitura/raciocínio).
   - Deixe o campo `Actual Tokens (tokens_actual, opcional)` pronto caso o usuário queira anotar o valor exato exibido na UI da IDE.
4. Anexe ao **`## Interaction Log`** eventuais prompts finais, alertas/decisões de `Verify`/`Ship` e respostas *verbatim* do usuário, e atualize `Status: Closed` e `Current Phase: Done` em `session.md` (e `Status: Completed` em `spec.md`).
5. **Archive Opcional:** verifique se o usuário possui `archiveRepo` configurado (ou pergunte se deseja arquivar fora do projeto). Se sim, oriente ou execute:
   ```bash
   node <caminho-do-ai-sdlc-kit>/scripts/install.mjs archive --work ".ai-works/<work-id>" --archive-repo "<caminho-archive-repo>"
   ```
   Registre o caminho arquivado em `Archived To`.
