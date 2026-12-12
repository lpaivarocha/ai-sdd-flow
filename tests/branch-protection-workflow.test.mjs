import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const INSTALL_CLI = path.join(ROOT, "scripts", "install.mjs");

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function readLines(relPath) {
  const content = readText(relPath);
  return { content, lines: content.split(/\r?\n/) };
}

describe("ai-sdlc-kit — Branch Protection & PR-Only Workflow", () => {
  it("AC-01: core/AGENTS.md prohibits direct commits to main/master and requires feature/* or hotfix/* + PR", () => {
    const { content, lines } = readLines("core/AGENTS.md");
    assert.ok(lines.length <= 120, `core/AGENTS.md has ${lines.length} lines (budget <= 120)`);

    const ruleMatch = content.match(/- \*\*Branch & PR Workflow:\*\*[^\r\n]+/);
    assert.ok(ruleMatch, "Missing Branch & PR Workflow rule in core/AGENTS.md");
    const rule = ruleMatch[0];

    assert.match(rule, /nunca faça commit nem push direto em `main`\/`master`/i);
    assert.match(rule, /sem commits|reposit[oó]rio vazio/i);
    assert.match(rule, /feature\/<slug>/);
    assert.match(rule, /hotfix\/<slug>/);
    assert.match(rule, /Pull Request|\bPR\b/);
  });

  it("AC-02: sdlc-implement enforces creating feature/<slug> on main/master before editing any file", () => {
    const { content, lines } = readLines("core/skills/sdlc-implement/SKILL.md");
    assert.ok(lines.length <= 100, `sdlc-implement/SKILL.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /^name:\s*sdlc-implement$/m);

    const gateMatch = content.match(/## Pré-Condição Obrigatória[\s\S]*?(?=## Passo a Passo)/);
    assert.ok(gateMatch, "Missing Pré-Condição Obrigatória section in sdlc-implement/SKILL.md");
    const gate = gateMatch[0];

    assert.match(gate, /já possui commits/i);
    assert.match(gate, /`main` ou `master`/);
    assert.match(gate, /crie\/troque automaticamente para `feature\/<slug>`/i);
    assert.match(gate, /antes de alterar qualquer arquivo/i);
    assert.match(gate, /reutilize-a/i);
  });

  it("AC-03: sdlc-ship blocks direct commit/push to main/master, handles no-Git repos, and directs PR", () => {
    const { content, lines } = readLines("core/skills/sdlc-ship/SKILL.md");
    assert.ok(lines.length <= 100, `sdlc-ship/SKILL.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /^name:\s*sdlc-ship$/m);

    const step1Match = content.match(/### 1\.[\s\S]*?(?=### 2\.)/);
    assert.ok(step1Match, "Missing Step 1 in sdlc-ship/SKILL.md");
    const step1 = step1Match[0];

    assert.match(step1, /não houver repositório Git inicializado/i);
    assert.match(step1, /git branch --show-current/);
    assert.match(step1, /já possui commits/i);
    assert.match(step1, /\*\*bloqueie\*\* commit\/push direto/i);
    assert.match(step1, /feature\/<slug>/);
    assert.match(step1, /hotfix\/<slug>/);
    assert.match(step1, /Pull Request|\bPR\b/);
  });

  it("AC-04: README documents branch/PR workflow and plugin manifests are SemVer >= 1.3.0", () => {
    const readme = readText("README.md");
    assert.match(readme, /feature\/<slug>|feature\/\*/);
    assert.match(readme, /hotfix\/<slug>|hotfix\/\*/);
    assert.match(readme, /Pull Request|\bPR\b/);

    const agyManifest = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claudeManifest = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agyManifest.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agyManifest.version}"`);
    const [, major, minor] = m.map(Number);
    assert.ok(major > 1 || (major === 1 && minor >= 3), `Expected version >= 1.3.0, got ${agyManifest.version}`);
    assert.equal(claudeManifest.version, agyManifest.version);
  });

  it("AC-05: doctor, build, and multi-IDE dist propagation (rules, skills, manifests) succeed", () => {
    const doctorOut = execFileSync(process.execPath, [INSTALL_CLI, "doctor"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.match(doctorOut, /Doctor finished with 0 error\(s\)\./);

    execFileSync(process.execPath, [INSTALL_CLI, "build"], {
      cwd: ROOT,
      encoding: "utf8",
    });

    const coreRules = readText("core/AGENTS.md");
    assert.equal(readText("dist/antigravity/rules/AGENTS.md"), coreRules);
    assert.equal(readText("dist/claude-code/.claude/AGENTS.md"), coreRules);
    assert.ok(
      readText("dist/copilot/.github/copilot-instructions.md").includes(coreRules),
      "Copilot instructions must include updated core/AGENTS.md"
    );

    const srcAgyManifest = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const distAgyManifest = JSON.parse(readText("dist/antigravity/plugin.json"));
    const distClaudeManifest = JSON.parse(readText("dist/claude-code/.claude-plugin/plugin.json"));
    assert.equal(distAgyManifest.version, srcAgyManifest.version);
    assert.equal(distClaudeManifest.version, srcAgyManifest.version);

    for (const skill of ["sdlc-implement", "sdlc-ship"]) {
      const src = readText(`core/skills/${skill}/SKILL.md`);
      assert.equal(readText(`dist/antigravity/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/copilot/.github/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/claude-code/.claude/skills/${skill}/SKILL.md`), src);
    }
  });
});
