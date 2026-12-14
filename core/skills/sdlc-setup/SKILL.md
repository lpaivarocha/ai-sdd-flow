---
name: sdlc-setup
description: >-
  Verifica pre-requisitos (Git/Node), roda doctor/build, instala o plugin (Antigravity/Copilot/Claude) e configura archiveRepo.
---

# Skill: `sdlc-setup` (Prerequisites, Install & Doctor)

## Objetivo
Garantir que o ambiente local possua todos os pré-requisitos necessários, instalar os adaptadores escolhidos do `ai-sdlc-kit` e validar que tudo está operacional.

## Quando Ativar
- Primeira vez após clonar `ai-sdlc-kit`.
- Ao atualizar o repositório e querer republicar o plugin localmente.
- Ao diagnosticar por que skills, rules ou agents não estão carregando.

## Passo a Passo

### 1. Diagnóstico de Pré-Requisitos (`Environment Check`)
Verifique o sistema operacional e a disponibilidade dos runtimes básicos:
- **Git** (`git --version`)
- **Node.js >= 18** (`node --version`) — necessário para executar `scripts/install.mjs` (zero dependências externas).
- **Runtimes adicionais** (ex.: **Python 3**): verifique somente se o projeto ou scripts customizados adicionados pelo usuário exigirem.

Se algum pré-requisito estiver ausente:
1. Informe claramente o que falta e **peça confirmação** antes de instalar na máquina.
2. Após confirmação, use o gerenciador de pacotes nativo do SO:
   - **Windows:** `winget install --id OpenJS.NodeJS.LTS -e` / `winget install --id Git.Git -e` / `winget install --id Python.Python.3.12 -e`
   - **macOS:** `brew install node git` (ou `python`)
   - **Linux (Debian/Ubuntu):** `sudo apt-get update && sudo apt-get install -y nodejs git`
3. Revalide com `--version` após a instalação.

### 2. Executar o `doctor` do Kit
Na raiz do repositório `ai-sdlc-kit`, execute:
```bash
node scripts/install.mjs doctor
```
Analise a saída para confirmar caminhos de instalação (ex.: `~/.gemini/config/plugins/` para Antigravity) e integridade do `core/`.

### 3. Alinhar Plataformas e Preferências com o Usuário
Confirme rapidamente:
1. Quais plataformas instalar agora:
   - **Antigravity** (recomendado: global `--global` em `~/.gemini/config/plugins/ai-sdlc-kit`, ou local `--target <projeto>/.agents/plugins/ai-sdlc-kit`).
   - **GitHub Copilot** (aplicado em um projeto específico: `--target <caminho-do-projeto>`).
   - **Claude Code** (adaptador mínimo customizável: `--target <caminho-do-projeto>` ou `dist/claude-code`).
2. Se deseja configurar um **repositório privado de histórico (`archiveRepo`)** em `~/.ai-sdlc-kit.json` para salvar works encerrados fora dos projetos.

### 4. Instalar e Validar
Execute os comandos correspondentes:
```bash
node scripts/install.mjs build
node scripts/install.mjs install antigravity --global
# Opcional para projetos que usam Copilot ou Claude Code:
# node scripts/install.mjs install copilot --target <caminho-do-projeto>
# node scripts/install.mjs install claude --target <caminho-do-projeto>
```

### 5. Checklist de Validação Final
- [ ] `doctor` passou sem erros.
- [ ] `plugin.json`, `rules/AGENTS.md`, `skills/` (9 skills) e `agents/` (4 agents) presentes no destino.
- [ ] Preferência de `archiveRepo` salva (se configurada).
- [ ] Informe ao usuário que, no Antigravity, o plugin carrega automaticamente a partir do próximo turno (e como aplicar nos projetos Copilot/Claude).
- [ ] **Dica opcional de Baixo Atrito (`Command Allowlist`):** sugira ao usuário liberar na *Allowlist* da IDE apenas prefixos seguros de leitura/validação (`git status`, `git diff`, `git log`, `git branch --show-current`, `node --test`, `node scripts/install.mjs doctor`, `node scripts/install.mjs scan-secrets`) e bloquear destrutivos na *Denylist* (`git push --force`, `git push -f`, `git reset --hard`) para reduzir prompts de permissão no modo `Autonomous`.
