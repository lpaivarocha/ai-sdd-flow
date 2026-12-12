---
name: sdlc-init
description: >-
  Use esta skill para inicializar a estrutura SDD do ai-sdlc-kit em um projeto novo (greenfield) ou existente (brownfield), criando AGENTS.md, docs/project/ (incluindo codebase-map.md compacto), docs/adr/ e configurando .ai-works/ no .gitignore.
---

# Skill: `sdlc-init` (Project Bootstrap)

## Objetivo
Predefinir a estrutura de organização SDD dentro de um projeto-alvo, criando a memória viva do repositório e a área não versionada `.ai-works/` com custo mínimo de tokens.

## Regra de Segurança
- **Nunca execute este bootstrap silenciosamente.** Se o usuário ainda não pediu explicitamente, pergunte primeiro se deseja inicializar o repositório com a estrutura `ai-sdlc-kit`.

## Passo a Passo

### 1. Identificar Greenfield vs. Brownfield
- **Projeto existente (`Brownfield`):** delegue ao agent **`explorer`** (`model_tier: fast`) o mapeamento inicial (stack, árvore principal, entrypoints, comandos reais de build/test/lint e convenções existentes).
- **Projeto novo (`Greenfield`):** faça de 3 a 5 perguntas curtas ao usuário (nome, objetivo, stack pretendida, arquitetura e estratégia de testes).

### 2. Criar / Atualizar Estrutura Versionada do Projeto
Use os templates de `./references/templates/` (ou `core/templates/` no repo-fonte, adaptando ao que foi descoberto sem sobrescrever conteúdo útil existente):
- `AGENTS.md` — regras locais, stack e comandos reais (`build`, `scoped test`, `full test`, `lint`). Se já existir, proponha merge preservando regras existentes.
- `docs/project/overview.md` — visão, personas, In Scope / Out of Scope.
- `docs/project/architecture.md` — stack, camadas, integrações e princípios de testabilidade.
- `docs/project/codebase-map.md` — **mapa compacto com limite rígido de 150 linhas** (árvore principal, entrypoints, módulos-chave, comandos rápidos e gotchas).
- `docs/adr/` — pasta pronta para futuros `ADR`s (crie um `.gitkeep` ou `README.md` curto se estiver vazia).

### 3. Configurar Área Não Versionada (`.ai-works/`)
- Crie o diretório `.ai-works/` na raiz do projeto.
- Verifique `.gitignore`: se `.ai-works/` ainda não estiver listado, adicione uma seção clara:
  ```gitignore
  # AI SDLC Kit local works (non-versioned)
  .ai-works/
  ```

### 4. Adaptadores Locais (Opcional)
Se o projeto também for usado no **GitHub Copilot** ou **Claude Code**, ofereça instalar os adaptadores locais no repositório (`.github/` ou `CLAUDE.md`) via `scripts/install.mjs`.

### 5. Validação e Handoff
- Confirme que `docs/project/codebase-map.md` tem **<= 150 linhas**.
- Confirme que `.ai-works/` está ignorado pelo Git (`git check-ignore .ai-works/` quando houver Git).
- Apresente um resumo curto dos arquivos criados e pergunte se o usuário quer ajustar algo antes de iniciar o primeiro work (`sdlc-spec`).
