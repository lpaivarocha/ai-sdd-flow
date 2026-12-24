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

describe("ai-sdd-flow — Low-Friction Plan Mode & Execution Mode Selection", () => {
  it("AC-01: core/templates/plan.md declares Execution Mode (Autonomous | Supervised)", () => {
    const content = readText("core/templates/plan.md");
    assert.match(content, /- \*\*Execution Mode:\*\*.*Autonomous.*Supervised/);
  });

  it("AC-02: sdd-plan enforces Native Tools First in Discovery and asks Execution Mode at Approval Gate", () => {
    const { content, lines } = readLines("core/skills/sdd-plan/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-plan/SKILL.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /Native Tools First[\s\S]*avoid unnecessary shell\/Git commands/i);

    const step3 = content.match(/### 3\.[\s\S]*$/);
    assert.ok(step3, "Missing Step 3 (Approval Gate) in sdd-plan/SKILL.md");
    assert.match(step3[0], /Execution Mode/);
    assert.match(step3[0], /Autonomous/);
    assert.match(step3[0], /Supervised/);
  });

  it("AC-03: sdd-implement validates Execution Mode with Supervised fallback and specifies Always-Allow commands", () => {
    const { content, lines } = readLines("core/skills/sdd-implement/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-implement/SKILL.md has ${lines.length} lines (budget <= 100)`);

    const gate = content.match(/## Mandatory Pre-Conditions[\s\S]*?(?=## Steps)/);
    assert.ok(gate, "Missing Gate Check in sdd-implement/SKILL.md");
    assert.match(gate[0], /Execution Mode/);
    assert.match(gate[0], /default to `Supervised`/i);
    assert.match(gate[0], /in `Autonomous`[\s\S]*brief confirmation in `Supervised`/i);

    assert.match(content, /Always-Allow Friendly[\s\S]*1 simple, direct command per call/i);
    assert.match(content, /without chaining `;`\/`&&`, pipes \(`\|`\)/i);
  });

  it("AC-04: sdd-session uses context timestamp across all modes and sdd-setup provides safe Allowlist/Denylist", () => {
    const session = readLines("core/skills/sdd-session/SKILL.md");
    assert.ok(session.lines.length <= 100, `sdd-session/SKILL.md has ${session.lines.length} lines (budget <= 100)`);
    const ctxMatches = session.content.match(/current.*timestamp.*IDE context|current IDE context timestamp/gi) || [];
    assert.equal(ctxMatches.length, 3, "Expected context-first timestamp rule in checkpoint, resume, and close");

    const setup = readLines("core/skills/sdd-setup/SKILL.md");
    assert.ok(setup.lines.length <= 100, `sdd-setup/SKILL.md has ${setup.lines.length} lines (budget <= 100)`);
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
      "dist/antigravity/skills/sdd-init/references/templates/plan.md",
      "dist/copilot/.github/skills/sdd-init/references/templates/plan.md",
      "dist/claude-code/.claude/skills/sdd-init/references/templates/plan.md",
    ]) {
      assert.equal(readText(target), corePlanTpl, `Propagated plan.md template mismatch at ${target}`);
    }

    for (const skill of ["sdd-plan", "sdd-implement", "sdd-session", "sdd-setup"]) {
      const src = readText(`core/skills/${skill}/SKILL.md`);
      assert.equal(readText(`dist/antigravity/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/copilot/.github/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/claude-code/.claude/skills/${skill}/SKILL.md`), src);
    }
  });
});
