# Project Overview

- **Project Name:** `ai-sdlc-kit`
- **Last Updated:** `2026-12-12`

## Vision & Objective
O `ai-sdlc-kit` padroniza o ciclo de engenharia de software assistida por IA (**AI-SDLC**) através de **Spec-Driven Development (SDD)**, **AI-TDD**, **Scope Guard**, **Model Tiering** e **Session Continuity**. Ele entrega uma fonte única de verdade em Markdown (`core/`) compilada por adaptadores finos para **Antigravity**, **GitHub Copilot** e **Claude Code**, eliminando retrabalho por falta de especificação, perda de contexto entre sessões/IDEs e desperdício de tokens.

## Target Users / Personas
- **Software Engineers & Tech Leads:** precisam de previsibilidade, controle de escopo (`Approval Gate` + `scope-guard`) e continuidade de sessão em projetos reais assistidos por IA.
- **Multi-IDE AI Practitioners:** alternam entre Antigravity, GitHub Copilot e Claude Code sem querer reescrever regras, skills e subagents para cada ferramenta.

## Core Capabilities (In Scope)
- Triagem automática `Fast-Track` vs. `SDD Full` com `Intake Gate` para prompts espontâneos.
- Fluxo SDD ponta a ponta (`sdlc-init`, `sdlc-spec`, `sdlc-plan`, `sdlc-implement`, `sdlc-session`, `sdlc-verify`, `sdlc-ship`, `sdlc-setup`, `sdlc-meta-author`).
- Subagents especializados com `model_tier` abstrato (`explorer`, `scope-guard`, `architect`, `reviewer`).
- Continuidade entre sessões e IDEs via `.ai-works/<YYYYMMDD-slug>/session.md` (*save-game* compacto no topo + `Interaction Log` *append-only* no rodapé) com métricas e archive opcional.
- Gate obrigatório de segurança pré-commit (`scan-secrets`) ao finalizar works, bloqueando vazamento de senhas, tokens, chaves privadas ou `.env` e consultando o usuário.
- CLI zero-dependency em Node.js ESM (`scripts/install.mjs`) para `doctor`, `build`, `install`, `config`, `archive` e `scan-secrets`.

## Explicit Non-Goals (Out of Scope)
- Acoplar o `core/` a um único modelo comercial ou tool proprietária de uma IDE.
- Introduzir dependências externas (`npm install` / `node_modules`) para o funcionamento básico do CLI.
- Versionar rascunhos e logs de sessão (`.ai-works/`) dentro do Git dos projetos-alvo.

## Key Constraints
- `core/AGENTS.md` deve permanecer sempre abaixo de **120 linhas**.
- `docs/project/codebase-map.md` deve permanecer abaixo de **150 linhas**.
- Convenção de idioma: explicações e documentação em **Português (PT-BR)**; código, nomes de arquivos, pastas, skills, agents e conceitos técnicos em **Inglês**.
