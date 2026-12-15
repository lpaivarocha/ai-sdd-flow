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

describe("ai-sdd-flow — Base Branch Sync & Automatic PR Creation", () => {
  it("AC-01: core/templates/plan.md declares Base Branch field", () => {
    const content = readText("core/templates/plan.md");
    assert.match(content, /- \*\*Base Branch:\*\*.*`main`/);
  });

  it("AC-02: sdd-plan confirms and records Base Branch alongside Execution Mode at Approval Gate", () => {
    const { content, lines } = readLines("core/skills/sdd-plan/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-plan/SKILL.md has ${lines.length} lines (budget <= 100)`);

    const step3 = content.match(/### 3\.[\s\S]*$/);
    assert.ok(step3, "Missing Step 3 (Approval Gate) in sdd-plan/SKILL.md");
    assert.match(step3[0], /Base Branch/);
    assert.match(step3[0], /Execution Mode/);
    assert.match(step3[0], /registre `Base Branch`, `Execution Mode`/);
  });

  it("AC-03: sdd-implement syncs origin/<base-branch>, checks clean working tree, handles existing branch and local fallback", () => {
    const { content, lines } = readLines("core/skills/sdd-implement/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-implement/SKILL.md has ${lines.length} lines (budget <= 100)`);

    const gate = content.match(/## Pré-Condição Obrigatória[\s\S]*?(?=## Passo a Passo)/);
    assert.ok(gate, "Missing Gate Check in sdd-implement/SKILL.md");
    assert.match(gate[0], /Base Branch/);
    assert.match(gate[0], /git fetch origin <base-branch>/);
    assert.match(gate[0], /git checkout --no-track -b feature\/<slug> origin\/<base-branch>/);
    assert.match(gate[0], /fallback para `<base-branch>` local/i);
    assert.match(gate[0], /working tree.*limpo/i);
    assert.match(gate[0], /outro work.*nunca empilhe/i);
    assert.match(gate[0], /já existir localmente/i);
  });

  it("AC-04: sdd-ship protects custom Base Branch, syncs safely after commit, and automates non-interactive PR in Autonomous", () => {
    const { content, lines } = readLines("core/skills/sdd-ship/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-ship/SKILL.md has ${lines.length} lines (budget <= 100)`);

    const step1 = content.match(/### 1\.[\s\S]*?(?=### 2\.)/);
    assert.ok(step1, "Missing Step 1 in sdd-ship/SKILL.md");
    assert.match(step1[0], /`<base-branch>`, `main` ou `master`/);

    const step3 = content.match(/### 3\.[\s\S]*?(?=### 4\.)/);
    assert.ok(step3, "Missing Step 3 in sdd-ship/SKILL.md");
    assert.match(step3[0], /Execution Mode/);
    assert.match(step3[0], /Autonomous/);
    assert.match(step3[0], /scan-secrets/);
    assert.match(step3[0], /git fetch origin <base-branch>/);
    assert.match(step3[0], /git rev-list --count HEAD\.\.origin\/<base-branch>/);
    assert.match(step3[0], /git merge --no-edit origin\/<base-branch>/);
    assert.match(step3[0], /conflito, \*\*PARE\*\*/i);
    assert.match(step3[0], /gh pr create --base <base-branch> --title/);
    assert.match(step3[0], /Se `gh` não estiver instalado\/autenticado/i);
    assert.match(step3[0], /Supervised.*peça confirmação explícita/i);
  });

  it("AC-05: plugin manifests are SemVer >= 1.6.0 and doctor/build propagate templates and skills to dist/*", () => {
    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agy.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agy.version}"`);
    const [, major, minor] = m.map(Number);
    assert.ok(major > 1 || (major === 1 && minor >= 6), `Expected version >= 1.6.0, got ${agy.version}`);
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

    for (const skill of ["sdd-plan", "sdd-implement", "sdd-ship"]) {
      const src = readText(`core/skills/${skill}/SKILL.md`);
      assert.equal(readText(`dist/antigravity/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/copilot/.github/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/claude-code/.claude/skills/${skill}/SKILL.md`), src);
    }
  });
});
