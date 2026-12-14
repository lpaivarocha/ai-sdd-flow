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

describe("ai-sdlc-kit — Low-Friction Plan Mode & Execution Mode Selection", () => {
  it("AC-01: core/templates/plan.md declares Execution Mode (Autonomous | Supervised)", () => {
    const content = readText("core/templates/plan.md");
    assert.match(content, /- \*\*Execution Mode:\*\*.*Autonomous.*Supervised/);
  });

  it("AC-02: sdlc-plan enforces Native Tools First in Discovery and asks Execution Mode at Approval Gate", () => {
    const { content, lines } = readLines("core/skills/sdlc-plan/SKILL.md");
    assert.ok(lines.length <= 100, `sdlc-plan/SKILL.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /Native Tools First[\s\S]*evite comandos de terminal\/Git desnecessários/i);

    const step3 = content.match(/### 3\.[\s\S]*$/);
    assert.ok(step3, "Missing Step 3 (Approval Gate) in sdlc-plan/SKILL.md");
    assert.match(step3[0], /Execution Mode/);
    assert.match(step3[0], /Autonomous/);
    assert.match(step3[0], /Supervised/);
  });

  it("AC-03: sdlc-implement validates Execution Mode with Supervised fallback and specifies Always-Allow commands", () => {
    const { content, lines } = readLines("core/skills/sdlc-implement/SKILL.md");
    assert.ok(lines.length <= 100, `sdlc-implement/SKILL.md has ${lines.length} lines (budget <= 100)`);

    const gate = content.match(/## Pré-Condição Obrigatória[\s\S]*?(?=## Passo a Passo)/);
    assert.ok(gate, "Missing Gate Check in sdlc-implement/SKILL.md");
    assert.match(gate[0], /Execution Mode/);
    assert.match(gate[0], /assuma `Supervised`/i);
    assert.match(gate[0], /em `Autonomous`[\s\S]*confirmação breve em `Supervised`/i);

    assert.match(content, /Always-Allow Friendly[\s\S]*1 comando simples e direto por chamada/i);
    assert.match(content, /sem encadear com `;`\/`&&`, pipes \(`\|`\)/i);
  });

  it("AC-04: sdlc-session uses context timestamp across all modes and sdlc-setup provides safe Allowlist/Denylist", () => {
    const session = readLines("core/skills/sdlc-session/SKILL.md");
    assert.ok(session.lines.length <= 100, `sdlc-session/SKILL.md has ${session.lines.length} lines (budget <= 100)`);
    const ctxMatches = session.content.match(/timestamp atual.*contexto da IDE/gi) || [];
    assert.equal(ctxMatches.length, 3, "Expected context-first timestamp rule in checkpoint, resume, and close");

    const setup = readLines("core/skills/sdlc-setup/SKILL.md");
    assert.ok(setup.lines.length <= 100, `sdlc-setup/SKILL.md has ${setup.lines.length} lines (budget <= 100)`);
    assert.match(setup.content, /Command Allowlist/);
    assert.match(setup.content, /`git status`/);
    assert.match(setup.content, /`git diff`/);
    assert.match(setup.content, /`git branch --show-current`/);
    assert.match(setup.content, /`node scripts\/install\.mjs doctor`/);
    assert.match(setup.content, /`node scripts\/install\.mjs scan-secrets`/);
    assert.match(setup.content, /`git push --force`, `git push -f`, `git reset --hard`/);
    assert.ok(!/`git branch`,/.test(setup.content), "Allowlist must not recommend broad 'git branch' prefix");
  });

  it("AC-05: plugin manifests are SemVer >= 1.5.0 and doctor/build propagate templates and skills to dist/*", () => {
    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agy.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agy.version}"`);
    const [, major, minor] = m.map(Number);
    assert.ok(major > 1 || (major === 1 && minor >= 5), `Expected version >= 1.5.0, got ${agy.version}`);
    assert.equal(claude.version, agy.version);

    const doctorOut = execFileSync(process.execPath, [INSTALL_CLI, "doctor"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.match(doctorOut, /Doctor finished with 0 error\(s\)\./);

    execFileSync(process.execPath, [INSTALL_CLI, "build"], {
      cwd: ROOT,
      encoding: "utf8",
    });

    assert.equal(JSON.parse(readText("dist/antigravity/plugin.json")).version, agy.version);
    assert.equal(JSON.parse(readText("dist/claude-code/.claude-plugin/plugin.json")).version, agy.version);

    const corePlanTpl = readText("core/templates/plan.md");
    for (const target of [
      "dist/antigravity/templates/plan.md",
      "dist/antigravity/skills/sdlc-init/references/templates/plan.md",
      "dist/copilot/.github/skills/sdlc-init/references/templates/plan.md",
      "dist/claude-code/.claude/skills/sdlc-init/references/templates/plan.md",
    ]) {
      assert.equal(readText(target), corePlanTpl, `Propagated plan.md template mismatch at ${target}`);
    }

    for (const skill of ["sdlc-plan", "sdlc-implement", "sdlc-session", "sdlc-setup"]) {
      const src = readText(`core/skills/${skill}/SKILL.md`);
      assert.equal(readText(`dist/antigravity/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/copilot/.github/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/claude-code/.claude/skills/${skill}/SKILL.md`), src);
    }
  });
});
