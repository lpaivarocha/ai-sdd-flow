# AI SDD Flow (`ai-sdd-flow`)

> O `ai-sdd-flow` é um plugin independente de modelo e multiplataforma para **SDD (Spec-Driven Development) com IA**, combinando **AI-TDD**, **Scope Guard**, **Model Tiering** e **Session Continuity**.

---

## 1. A Ideia

Trabalhar com agentes de IA no desenvolvimento de software costuma falhar por quatro motivos recorrentes:

1. **A IA pula direto para o código** sem alinhar requisitos, *edge cases* ou o que está fora de escopo — gerando retrabalho caro.
2. **Contexto se perde entre sessões e ferramentas:** quando você pausa no fim do dia, troca de chat ou muda de IDE (ex.: Antigravity → GitHub Copilot), o agente precisa "redescobrir" o repositório inteiro e queima dezenas de milhares de tokens.
3. **Execução sem freios gera *Scope Drift*:** no modo autônomo, o agente começa a alterar arquivos não pedidos ou declara tarefas prontas sem evidência real de testes.
4. **Acoplamento a uma única ferramenta:** suas regras, skills e agentes ficam presos ao formato de uma IDE específica.

O **`ai-sdd-flow`** resolve isso transformando seu jeito de trabalhar em um **contrato estruturado em arquivos simples (Markdown)** — dividido entre um **Core 100% portável** e **Adaptadores finos** para **Antigravity**, **GitHub Copilot** e **Claude Code**.

---

## 2. Objetivo

Padronizar o ciclo completo de engenharia assistida por IA para que qualquer demanda — de um ajuste simples a uma feature complexa — siga um processo **previsível, auditável, testável e retomável de onde parou**, independente do modelo (Gemini, Claude, GPT) ou da plataforma que você estiver usando.

---

## 3. Ganhos Reais em Usá-lo

| Ganho | Como o `ai-sdd-flow` entrega na prática |
| :--- | :--- |
| **Economia de Tokens** | `AGENTS.md` ultra-enxuto (< 120 linhas), *Progressive Disclosure* nas skills, `codebase-map.md` compacto (< 150 linhas), `Target Files` explícitos no plano, testes escopados e **Model Tiering** (`fast` para exploração/checagem de escopo, `reasoning` só onde precisa). |
| **Continuidade Real de Sessão** | Cada trabalho gera um `.ai-works/<YYYYMMDD-slug>/session.md` (*save-game* no topo + `Interaction Log` *append-only* no rodapé com prompts/respostas literais do usuário e perguntas objetivas da IA). Na retomada (`resume`), o agente lê só o cabeçalho (`linhas 1–55`) para economizar tokens. |
| **Autonomia com Controle** | **Modo Interativo** na concepção (`sdd-spec` + `sdd-plan`) → **Approval Gate** obrigatório (onde você escolhe a **`Base Branch`** e o **`Execution Mode`**: `Autonomous` ou `Supervised`) → execução em `sdd-implement` auditada por um **`scope-guard`** independente contra o `git diff`. |
| **Qualidade Testável (`AI-TDD`)** | Todo `Acceptance Criterion` nasce com estratégia de verificação. A IA segue **Test → Implement → Verify** e nunca marca uma task concluída sem evidência real de execução. |
| **Zero Poluição, PR Automático e Docs Vivas** | Documentação viva (`docs/project/`, `docs/adr/`) fica versionada e revisada junto com o `README.md` no `sdd-ship`; `.ai-works/` fica no `.gitignore` (com archive opcional). Nenhum commit vai direto para `main`/`master` (nem para a `Base Branch` escolhida) — o agente sincroniza a base, cria `feature/<slug>` ou `hotfix/<slug>` e, em modo `Autonomous`, abre o **Pull Request** automaticamente via `gh pr create`. |
| **Portabilidade Multi-IDE** | Uma única fonte de verdade (`core/`) compilada para **Antigravity** (plugin nativo), **GitHub Copilot** (`.github/`) e **Claude Code** (adaptador mínimo customizável). |

---

## 4. Como o Fluxo Funciona

O kit opera em **três trilhas** para evitar burocracia e economizar tokens:

- **`Fast-Track` (`<= 2` arquivos, baixo risco):** ajuste simples/bugfix isolado → confirmar entendimento, criar branch `hotfix/*`/`feature/*`, alterar com escopo mínimo, testar, revisar `README.md`/`docs/` se alterar uso/comandos/config e abrir PR (sem `.ai-works/` nem subagents).
- **`SDD Light` (`3–5` arquivos, sem mudança estrutural):** `.ai-works/<YYYYMMDD-slug>/plan.md` unificado (`Scope`, `AC-XX`, `Target Files` e `Tasks`) + `session.md`, mantendo **Approval Gate** e usando apenas **1** subagent (`reviewer`) no `sdd-verify`.
- **`SDD Full` (`> 5` arquivos ou mudança arquitetural):** fluxo completo:

```mermaid
flowchart LR
    Init["sdd-init\n(Bootstrap + codebase-map)"] --> Spec["sdd-spec\n(Modo Interativo)"]
    Spec --> Plan["sdd-plan\n(plan.md com Tasks + ADRs)"]
    Plan --> Gate{"Approval Gate"}
    Gate -->|"Aprovado"| Impl["sdd-implement\n(Modo Autonomo + AI-TDD)"]
    Impl <--> Sess["sdd-session\n(Checkpoint / Resume)"]
    Impl --> Verify["sdd-verify\n(scope-guard + reviewer)"]
    Verify --> Ship["sdd-ship\n(PR, docs vivas, close & archive)"]
```

---

## 5. Como Entrar em Ação após Clonar (Setup & Pré-requisitos)

### Pré-requisitos
- **Git**
- **Node.js >= 18** *(o instalador `scripts/install.mjs` usa apenas módulos nativos do Node — zero `npm install`)*

### Caminho 1 — Assistido pela IA (Recomendado)
1. Clone o repositório:
   ```bash
   git clone https://github.com/lpaivarocha/ai-sdd-flow.git
   ```
2. Abra a pasta `ai-sdd-flow` no **Antigravity**, **GitHub Copilot** ou **Claude Code** e peça:
   > *"Execute a skill `sdd-setup` para verificar pré-requisitos e instalar o `ai-sdd-flow`."*
3. A IA vai checar Git/Node (e ajudar a instalar o que faltar sob sua confirmação), rodar o `doctor`, instalar o plugin local e configurar suas preferências (incluindo o repositório opcional de archive).

### Caminho 2 — Via CLI direto (1 minuto)
```bash
# 1. Verificar pre-requisitos e integridade do kit
node scripts/install.mjs doctor

# 2. Instalar como plugin global no Antigravity (~/.gemini/config/plugins/ai-sdd-flow)
node scripts/install.mjs install antigravity --global

# 3. (Opcional) Aplicar adaptador do GitHub Copilot em um projeto especifico
node scripts/install.mjs install copilot --target /caminho/do/seu-projeto

# 4. (Opcional) Aplicar adaptador minimo customizavel do Claude Code em um projeto
node scripts/install.mjs install claude --target /caminho/do/seu-projeto

# 5. (Opcional) Configurar repositorio privado para arquivar works encerrados
node scripts/install.mjs config --archive-repo /caminho/do/ai-works-history

# 6. Verificar arquivos candidatos a commit contra vazamento de secrets/senhas
node scripts/install.mjs scan-secrets --target /caminho/do/seu-projeto
```

---

## 6. Estrutura Criada dentro de cada Projeto-Alvo (`sdd-init`)

Ao iniciar um trabalho SDD em um projeto que ainda não possui a estrutura, o agente detecta automaticamente e oferece executar `sdd-init`:

```text
<seu-projeto>/
├── AGENTS.md                              # Versionado: stack, comandos e regras locais
├── .gitignore                             # Recebe `.ai-works/` automaticamente
├── docs/                                  # Versionado: memoria viva do projeto
│   ├── project/
│   │   ├── overview.md
│   │   ├── architecture.md
│   │   └── codebase-map.md                # Compacto (<= 150 linhas) para economizar tokens
│   └── adr/                               # Architecture Decision Records
└── .ai-works/                             # NAO versionado (gitignored)
    └── 20261212-create-customer-screen/   # Um diretorio por work (YYYYMMDD-slug)
        ├── spec.md                        # O QUE e POR QUE (SDD Full; opcional no SDD Light)
        ├── plan.md                        # COMO (Target Files, AI-TDD, Tasks e Approval Status)
        ├── session.md                     # Save-game (topo <=55 linhas) + Modelos + Interaction Log + metricas
        └── scratch/                       # Arquivos temporarios usados durante o plano
```

Ao fechar o work (`sdd-session close`), o `session.md` consolida o **esforço real (`effort_minutes`)**, a **estimativa transparente de tokens (`tokens_estimated` + `tokens_actual` opcional)** e os **modelos de IA usados pelo orquestrador e subagents**, podendo arquivar a pasta inteira no seu repositório privado de histórico via:

```bash
node scripts/install.mjs archive --work "/caminho/do/projeto/.ai-works/20261212-create-customer-screen"
```

---

## 7. Catálogo de Skills e Agents

### Skills (`core/skills/`)
| Skill | Fase / Finalidade |
| :--- | :--- |
| **`sdd-setup`** | Verifica pré-requisitos, instala runtimes ausentes (com confirmação), roda `doctor` e instala adaptadores. |
| **`sdd-init`** | Bootstrap SDD de projetos novos (*greenfield*) ou existentes (*brownfield*) + `codebase-map.md`. |
| **`sdd-spec`** | Modo interativo de concepção: entrevista estruturada, sugestão opcional de protótipo HTML em `scratch/` para novas telas de UI e `spec.md` com `Acceptance Criteria` testáveis. |
| **`sdd-plan`** | Design técnico (`plan.md` unificado com `Target Files`, `UI Mockup Reference` opcional e `Tasks`) para `SDD Light` ou `SDD Full`, ADRs e **Approval Gate** obrigatório (definindo `Base Branch` e `Execution Mode`: `Autonomous` ou `Supervised`). |
| **`sdd-implement`** | Execução dentro do plano aprovado com **AI-TDD**, sync seguro com `origin/<base-branch>`, criação de branch isolada e testes escopados. |
| **`sdd-session`** | *Save-game* (`checkpoint`), retomada econômica (`resume` linhas `1–55`), *Milestone Flush* no `Interaction Log` e `close` com métricas, modelos usados e archive. |
| **`sdd-verify`** | Verificação independente calibrada pela trilha (regra Anti-Telefone Sem Fio): `SDD Light` usa apenas `reviewer`; `SDD Full` combina `scope-guard` (`fast`) + testes completos + `reviewer` (`reasoning`, com suporte a **Lentes Focadas** e **Cross-Family Review** via `agent_overrides`). |
| **`sdd-ship`** | Proteção da `Base Branch`/`main` (`feature/*`/`hotfix/*`), gate obrigatório `scan-secrets`, revisão obrigatória de `README.md` e `docs/`, sync + PR automático (`gh pr create` em `Autonomous`) e `close`. |
| **`sdd-meta-author`** | Governança para criar e evoluir novas skills, agents e rules mantendo portabilidade e baixo custo de tokens. |

### Agents (`core/agents/`) e `Model Tiering`
| Agent | `model_tier` | Papel |
| :--- | :--- | :--- |
| **`explorer`** | `fast` | Mapeia repositórios *brownfield* e devolve síntese compacta sem poluir o contexto principal. |
| **`scope-guard`** | `fast` | Audita `git diff` contra `spec.md` e `plan.md`, detectando `Scope Drift` e critérios faltantes. |
| **`architect`** | `reasoning` | Compara 2–3 caminhos (incluindo *"não construir / reusar"*), expõe a premissa mais arriscada, propõe `Target Files` e ADRs. |
| **`reviewer`** | `reasoning` | Executa `Code Review` independente lendo direto do disco (suporta **Lentes Focadas** no `SDD Full` e *Cross-Family* via `agent_overrides` no `model-map.json`). |

---

## 8. Arquitetura do Repositório `ai-sdd-flow`

```text
ai-sdd-flow/
├── AGENTS.md               # Bootstrap para agentes que abrem este repositorio
├── README.md
├── core/                   # Fonte unica de verdade (agnostica de modelo/IDE)
│   ├── AGENTS.md           # Regras sempre ativas (<= 120 linhas)
│   ├── skills/             # 9 skills no padrao aberto SKILL.md
│   ├── agents/             # 4 agents com model_tier abstrato
│   └── templates/          # 8 templates SDD e session.md
├── adapters/               # Camada fina por plataforma
│   ├── antigravity/        # plugin.json + model-map.json
│   ├── copilot/            # header.md + model-map.json
│   └── claude-code/        # plugin.json + CLAUDE.md.tmpl + model-map.json
└── scripts/
    └── install.mjs         # CLI zero-dependency (doctor, build, install, config, archive, scan-secrets)
```

---

## 9. Convenção de Idioma e Evolução

- **Explicações, documentação e comunicação com o usuário:** Português (PT-BR).
- **Conceitos técnicos, acrônimos, código, nomes de arquivos, pastas, skills e agents:** Inglês.
- **Para evoluir o kit:** edite apenas `core/` ou `adapters/` (nunca `dist/`), siga `core/skills/sdd-meta-author/SKILL.md` e rode `node scripts/install.mjs doctor` e `node scripts/install.mjs build`.

---

## 10. Licença

Distribuído sob a licença **MIT**. Veja [LICENSE](./LICENSE) para mais detalhes.
