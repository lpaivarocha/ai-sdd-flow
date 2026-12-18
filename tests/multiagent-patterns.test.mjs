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

describe("ai-sdd-flow — Evidence-Based Multiagent Patterns (v2.2.0)", () => {
  it("AC-01: Anti-Telephone rule (disk is source of truth) enforced in sdd-plan, sdd-verify, and core agents", () => {
    for (const relPath of [
      "core/skills/sdd-plan/SKILL.md",
      "core/skills/sdd-verify/SKILL.md",
      "core/agents/architect.md",
      "core/agents/scope-guard.md",
      "core/agents/reviewer.md",
    ]) {
      const { content, lines } = readLines(relPath);
      assert.ok(lines.length <= 100, `${relPath} has ${lines.length} lines (budget <= 100)`);
      assert.match(
        content,
        /disco|diretamente.*arquivo|fonte original/i,
        `${relPath} must require reading original files from disk`
      );
    }

    assert.match(readText("core/skills/sdd-plan/SKILL.md"), /nunca substitua.*resumos|Anti-Telefone Sem Fio/i);
    assert.match(readText("core/skills/sdd-verify/SKILL.md"), /disco vence|Anti-Telefone Sem Fio/i);
  });

  it("AC-02: Focused Review Lenses supported in reviewer.md and sdd-verify (SDD Full only, SDD Light stays single call)", () => {
    const reviewer = readText("core/agents/reviewer.md");
    assert.match(reviewer, /Lente Focada|Lens/i);
    assert.match(reviewer, /exclusivamente.*foco|foco atribuído/i);

    const verify = readText("core/skills/sdd-verify/SKILL.md");
    assert.match(verify, /Lentes Focadas/i);
    assert.match(verify, /Correctness & Edge Cases/);
    assert.match(verify, /Security & Contracts/);
    assert.match(verify, /Test Quality/);
    assert.match(verify, /1 única chamada/);
  });

  it("AC-03: install.mjs supports optional agent_overrides in model-map.json for cross-family review", () => {
    const cli = readText("scripts/install.mjs");
    assert.match(cli, /agent_overrides\?\.\[meta\.name\]/);

    const verify = readText("core/skills/sdd-verify/SKILL.md");
    assert.match(verify, /Cross-Family|família diferente/i);
    assert.match(verify, /agent_overrides/);

    const readme = readText("README.md");
    assert.match(readme, /Cross-Family|agent_overrides/i);
    assert.match(readme, /Lentes Focadas/i);
  });

  it("AC-04: architect.md enforces 2-3 alternatives (including not building) and Riskiest Assumption; plan.md marks Deps", () => {
    const architect = readText("core/agents/architect.md");
    assert.match(architect, /2–3|2 a 3/i);
    assert.match(architect, /Não construir|reusar solução pronta/i);
    assert.match(architect, /Riskiest Assumption/i);

    const planTpl = readText("core/templates/plan.md");
    assert.match(planTpl, /Deps:\s*none/i);

    const planSkill = readText("core/skills/sdd-plan/SKILL.md");
    assert.match(planSkill, /Deps:/);
    assert.match(planSkill, /raias paralelas|independentes/i);
  });

  it("AC-05: plugin manifests are SemVer >= 2.2.0 and doctor/build propagate all updated agents, skills, and templates", () => {
    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agy.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agy.version}"`);
    const [, major, minor] = m.map(Number);
    assert.ok(major > 2 || (major === 2 && minor >= 2), `Expected version >= 2.2.0, got ${agy.version}`);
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

    for (const skill of ["sdd-plan", "sdd-verify"]) {
      const src = readText(`core/skills/${skill}/SKILL.md`);
      assert.equal(readText(`dist/antigravity/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/copilot/.github/skills/${skill}/SKILL.md`), src);
      assert.equal(readText(`dist/claude-code/.claude/skills/${skill}/SKILL.md`), src);
    }
  });
});
