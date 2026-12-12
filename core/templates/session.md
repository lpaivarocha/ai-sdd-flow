# Session Log & Save-Game: `<Work Title>`

- **Work ID:** `<YYYYMMDD-slug>`
- **Status:** `Active` | `Paused` | `Closed`
- **Current Phase:** `Spec` | `Plan` | `Approval Gate` | `Implement` | `Verify` | `Ship` | `Done`
- **Primary Platform:** `<Antigravity / GitHub Copilot / Claude Code>`

## Resume Pointer (Leia primeiro ao retomar em chat limpo)
- **Last Completed:** `<último marco ou task concluída>`
- **Next Immediate Action:** `<próximo passo exato>`
- **Active Blockers:** `None`
- **Key Decisions & Rejected Hypotheses:**
  - `<evita a IA repetir erros ou refazer perguntas já respondidas>`

## Session History
| # | Started At | Ended At | Effort (min) | Orchestrator (Platform / Model) | Subagents & Models | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `<YYYY-MM-DD HH:MM>` | `<YYYY-MM-DD HH:MM>` | `<0>` | `<tool / model>` | `<ex.: explorer (fast), reviewer (reasoning) ou None>` | `<resumo curto>` |

## Effort & Token Summary (Preenchido no `sdlc-session close`)
- **Total Real Effort (`effort_minutes`):** `<soma dos blocos em minutos>`
- **Estimated Tokens (`tokens_estimated`):** `<estimativa heurística aproximada — ex.: ~45k tokens>`
- **Actual Tokens (`tokens_actual`, opcional):** `<valor exato exibido pela IDE, se desejar>`
- **Models Used (Orchestrator & Subagents):** `<ex.: Orchestrator: <tool / model>; Subagents: scope-guard (fast), reviewer (reasoning)>`
- **Archived To:** `<caminho no repo de histórico ou "Local only">`

---

## Interaction Log (Append-Only — Não ler no `resume` padrão)
> No `sdlc-session resume`, leia por padrão apenas o cabeçalho operacional deste arquivo (linhas 1–55). Consulte esta seção apenas sob demanda para auditar decisões ou prompts específicos.

### [`<YYYY-MM-DD HH:MM>`] Phase: `<Spec | Plan | Approval Gate | Implement | Verify | Ship>`
- **User Prompt (Verbatim):**
  > `<texto literal enviado pelo usuário>`
- **AI Questions (Objective):**
  - `<pergunta objetiva feita pela IA, ou "None">`
- **User Answer (Verbatim):**
  > `<resposta literal do usuário, ou "N/A">`
