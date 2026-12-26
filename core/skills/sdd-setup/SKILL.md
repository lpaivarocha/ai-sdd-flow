---
name: sdd-setup
description: >-
  Checks prerequisites (Git/Node), runs doctor/build, installs the plugin (Antigravity/Copilot/Claude), and configures archiveRepo.
---

# Skill: `sdd-setup` (Prerequisites, Install & Doctor)

## Objective
Verify local environment prerequisites, install selected `ai-sdd-flow` adapters, and confirm the plugin is operational.

## When to Activate
- First time after cloning `ai-sdd-flow`.
- After updating the repository to republish the plugin locally.
- When troubleshooting why skills, rules, or agents fail to load.

## Steps

### 1. Environment Check
Inspect the OS and required runtimes:
- **Git** (`git --version`)
- **Node.js >= 18** (`node --version`) — required to run `scripts/install.mjs` (zero external dependencies).
- **Additional runtimes** (e.g., **Python 3**): check only if required by custom user scripts or target projects.

If any prerequisite is missing:
1. Report clearly what is missing and **ask for confirmation** before installing.
2. After confirmation, use the native OS package manager:
   - **Windows:** `winget install --id OpenJS.NodeJS.LTS -e` / `winget install --id Git.Git -e`
   - **macOS:** `brew install node git`
   - **Linux (Debian/Ubuntu):** `sudo apt-get update && sudo apt-get install -y nodejs git`
3. Re-verify with `--version`.

### 2. Run Kit `doctor`
From the `ai-sdd-flow` repository root, run:
```bash
node scripts/install.mjs doctor
```
Verify installation paths (e.g., `~/.gemini/config/plugins/` for Antigravity) and `core/` integrity.

### 3. Confirm Platforms & Preferences
Confirm briefly with the user:
1. Target platforms to install now:
   - **Antigravity** (recommended: global `--global` in `~/.gemini/config/plugins/ai-sdd-flow`, or local `--target <project>` which installs into `<project>/.agents/plugins/ai-sdd-flow`).
   - **GitHub Copilot** (applied to a specific project: `--target <project-path>`).
   - **Claude Code** (minimal customizable adapter: `--target <project-path>` or `dist/claude-code`).
2. Whether to configure a private history repository (`archiveRepo`) in `~/.ai-sdd-flow.json` for archiving closed works.

### 4. Build & Install
Run the corresponding commands:
```bash
node scripts/install.mjs build
node scripts/install.mjs install antigravity --global
# Optional for Copilot or Claude Code projects:
# node scripts/install.mjs install copilot --target <project-path>
# node scripts/install.mjs install claude --target <project-path>
```

### 5. Final Verification Checklist
- [ ] `doctor` passed with 0 errors.
- [ ] `plugin.json`, `rules/AGENTS.md`, `references/engineering-standards.md`, `skills/` (10 skills), and `agents/` (4 agents) exist at the target path.
- [ ] `archiveRepo` preference saved (if configured).
- [ ] Inform the user that Antigravity loads the plugin automatically on the next turn (and how to apply Copilot/Claude adapters).
- [ ] **Optional Low-Friction Tip (`Command Allowlist`):** suggest allowing only safe read/validation command prefixes in the IDE *Allowlist* (`git status`, `git diff`, `git log`, `git branch --show-current`, `node --test`, `node scripts/install.mjs doctor`, `node scripts/install.mjs scan-secrets`) and blocking destructive commands in the *Denylist* (`git push --force`, `git push -f`, `git reset --hard`) to reduce permission prompts in `Autonomous` mode.
