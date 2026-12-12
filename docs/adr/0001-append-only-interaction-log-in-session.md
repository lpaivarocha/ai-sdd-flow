# ADR-0001: Append-Only Interaction Log in `session.md` with Partial Header Read

- **Status:** `Accepted`
- **Date:** `2026-12-12`
- **Related Work:** `20261212-session-interaction-log`

## Context
Usuários do `ai-sdlc-kit` precisam preservar, dentro da sessão do work (`.ai-works/<YYYYMMDD-slug>/`), o histórico auditável do diálogo de concepção e decisões: prompts enviados pelo usuário, questionamentos feitos pela IA e respostas dadas pelo usuário. Contudo, um dos pilares centrais do kit é a **Economia de Tokens** ao retomar um work em chat limpo (`sdlc-session resume`). Se o agente ler centenas de linhas de transcrição em toda retomada, o ganho de abrir um chat limpo desaparece.

## Decision
1. Manter um **único artefato de sessão** (`.ai-works/<YYYYMMDD-slug>/session.md`) dividido por `---` em duas zonas posicionais:
   - **Cabeçalho Operacional (`linhas 1–55`):** metadados, `Resume Pointer`, `Session History` e `Effort & Token Summary`.
   - **Rodapé `## Interaction Log` (*append-only*):** entradas cronológicas contendo `User Prompt (Verbatim)`, `AI Questions (Objective)` e `User Answer (Verbatim)`.
2. Adotar **Fidelidade Assimétrica Consciente**: textos do usuário são sempre preservados literalmente (*verbatim*), enquanto os questionamentos da IA são registrados como bullets curtos e objetivos (sem copiar explicações longas ou blocos de código).
3. No **`sdlc-session resume`**, instruir a leitura padrão apenas das **linhas `1–55`** (expandindo apenas até alcançar o separador `## Interaction Log`, caso necessário), consultando o `Interaction Log` somente sob demanda para auditar uma decisão específica.

## Alternatives Considered
1. **Arquivo separado `.ai-works/<work>/interactions.md`:** manteria `session.md` curto fisicamente, mas fragmentaria o *save-game* em dois arquivos e aumentaria a complexidade de sincronização nas skills.
2. **Transcrição 100% literal incluindo textos completos da IA:** inflaria rapidamente o arquivo com explicações redundantes já refletidas em `spec.md`, `plan.md` e `git diff`.

## Consequences
- **Positive:** rastreabilidade completa das instruções e respostas literais do usuário (inclusive no `archive`), custo de leitura $O(1)$ na retomada (`linhas 1–55`) e zero alterações necessárias no comando `archive` de `scripts/install.mjs`.
- **Negative / Trade-offs:** exige disciplina nas skills (`sdlc-session`, `sdlc-spec`, `sdlc-plan`, `sdlc-implement`) para manter o cabeçalho operacional compacto (`<= 55` linhas) e anexar novas interações sempre no final do arquivo.
