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

function parseSkillDescription(markdown) {
  const fm = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return "";
  const lines = fm[1].split(/\r?\n/);
  let desc = "";
  let inDesc = false;
  for (const line of lines) {
    const m = line.match(/^description:\s*(.*)$/);
    if (m) {
      inDesc = true;
      const val = m[1].trim();
      if (val && val !== ">-" && val !== "|") desc = val;
    } else if (inDesc && /^\s+/.test(line)) {
      desc = (desc ? `${desc} ` : "") + line.trim();
    } else if (inDesc) {
      break;
    }
  }
  return desc.trim();
}

describe("ai-sdd-flow — Token Efficiency, SDD Light, Unified Plan & Model Tracking", () => {
  it("AC-01: core/AGENTS.md <= 3200 chars with 3 tracks and all gates; all 10 skill descriptions <= 140 chars", () => {
    const { content, lines } = readLines("core/AGENTS.md");
    assert.ok(lines.length <= 120, `core/AGENTS.md has ${lines.length} lines (budget <= 120)`);
    assert.ok(
      content.length <= 3200,
      `core/AGENTS.md has ${content.length} chars (budget <= 3200 chars for token efficiency)`
    );

    assert.match(content, /Fast-Track/);
    assert.match(content, /SDD Light/);
    assert.match(content, /SDD Full/);
    assert.match(content, /Intake Gate/);
    assert.match(content, /Approval Gate/);
    assert.match(content, /AI-TDD/);
    assert.match(content, /Branch & PR Workflow/);
    assert.match(content, /Secret Scan/i);

    const skillsDir = path.join(ROOT, "core", "skills");
    const skillNames = fs.readdirSync(skillsDir).filter((d) =>
      fs.statSync(path.join(skillsDir, d)).isDirectory()
    );
    assert.equal(skillNames.length, 10, "Expected 10 core skills");

    for (const name of skillNames) {
      const md = readText(`core/skills/${name}/SKILL.md`);
      const desc = parseSkillDescription(md);
      assert.ok(desc.length > 15, `Skill ${name} description is too short or missing`);
      assert.ok(
        desc.length <= 140,
        `Skill ${name} description has ${desc.length} chars (budget <= 140 chars): "${desc}"`
      );
    }
  });

  it("AC-02: plan.md unifies Tasks & SDD Light scope; tasks.md template is removed with zero core references", () => {
    assert.equal(
      fs.existsSync(path.join(ROOT, "core/templates/tasks.md")),
      false,
      "core/templates/tasks.md should be removed after unifying into plan.md"
    );

    const planTpl = readText("core/templates/plan.md");
    assert.match(planTpl, /SDD Light/);
    assert.match(planTpl, /## Tasks/);
    assert.match(planTpl, /- \[ \] \*\*T-01\*\*/);
    assert.match(planTpl, /- \[ \] \*\*T-FINAL\*\*/);

    function walkFiles(dir) {
      const results = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) results.push(...walkFiles(full));
        else results.push(full);
      }
      return results;
    }

    for (const fullPath of walkFiles(path.join(ROOT, "core"))) {
      const rel = path.relative(ROOT, fullPath).replace(/\\/g, "/");
      assert.ok(
        !/tasks\.md/.test(fs.readFileSync(fullPath, "utf8")),
        `${rel} still references separate tasks.md after unification into plan.md`
      );
    }
  });

  it("AC-03: sdd-plan and sdd-verify support SDD Light (single reviewer, no separate scope-guard/architect)", () => {
    const planSkill = readLines("core/skills/sdd-plan/SKILL.md");
    assert.ok(planSkill.lines.length <= 100, `sdd-plan has ${planSkill.lines.length} lines`);
    assert.match(planSkill.content, /SDD Light[\s\S]*skip separate `spec\.md` and `architect`/i);

    const verifySkill = readLines("core/skills/sdd-verify/SKILL.md");
    assert.ok(verifySkill.lines.length <= 100, `sdd-verify has ${verifySkill.lines.length} lines`);
    assert.match(verifySkill.content, /SDD Light[\s\S]*Skip a separate `scope-guard`/i);
    assert.match(verifySkill.content, /1 single call[\s\S]*reviewer[\s\S]*Target Files/i);
    assert.match(verifySkill.content, /SDD Full[\s\S]*scope-guard[\s\S]*reviewer/i);
  });

  it("AC-04: sdd-session, sdd-spec, sdd-plan, and sdd-implement adopt Milestone Flush and stay <= 100 lines", () => {
    for (const skill of ["sdd-session", "sdd-spec", "sdd-plan", "sdd-implement"]) {
      const { content, lines } = readLines(`core/skills/${skill}/SKILL.md`);
      assert.ok(lines.length <= 100, `${skill}/SKILL.md has ${lines.length} lines (budget <= 100)`);
      assert.match(content, /Milestone Flush|em lote/i, `${skill}/SKILL.md must specify Milestone Flush`);
    }
  });

  it("AC-05: README, codebase-map.md, and plugin manifests (SemVer >= 1.4.0) reflect SDD Light and unified plan", () => {
    const readme = readText("README.md");
    assert.match(readme, /SDD Light/);
    assert.match(readme, /8 SDD & session\.md templates|8 templates/);
    assert.ok(!/tasks\.md/.test(readme), "README.md should not reference separate tasks.md");

    const map = readLines("docs/project/codebase-map.md");
    assert.ok(map.lines.length <= 150, `codebase-map.md has ${map.lines.length} lines (budget <= 150)`);
    assert.match(map.content, /SDD Light/);
    assert.match(map.content, /8 SDD templates|8 templates/);
    assert.ok(!/tasks\.md/.test(map.content), "codebase-map.md should not reference separate tasks.md");

    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agy.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agy.version}"`);
    const [, major, minor] = m.map(Number);
    assert.ok(major > 1 || (major === 1 && minor >= 4), `Expected version >= 1.4.0, got ${agy.version}`);
    assert.equal(claude.version, agy.version);
  });

  it("AC-06: doctor, build, and multi-IDE dist propagation succeed without tasks.md", () => {
    const doctorOut = execFileSync(process.execPath, [INSTALL_CLI, "doctor"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.match(doctorOut, /Doctor finished with 0 error\(s\)\./);

    execFileSync(process.execPath, [INSTALL_CLI, "build"], {
      cwd: ROOT,
      encoding: "utf8",
    });

    assert.equal(fs.existsSync(path.join(ROOT, "dist/antigravity/templates/tasks.md")), false);
    assert.equal(
      fs.existsSync(path.join(ROOT, "dist/antigravity/skills/sdd-init/references/templates/tasks.md")),
      false
    );
    assert.equal(
      fs.existsSync(path.join(ROOT, "dist/copilot/.github/skills/sdd-init/references/templates/tasks.md")),
      false
    );
    assert.equal(
      fs.existsSync(path.join(ROOT, "dist/claude-code/.claude/skills/sdd-init/references/templates/tasks.md")),
      false
    );

    const srcAgy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const distAgy = JSON.parse(readText("dist/antigravity/plugin.json"));
    const distClaude = JSON.parse(readText("dist/claude-code/.claude-plugin/plugin.json"));
    assert.equal(distAgy.version, srcAgy.version);
    assert.equal(distClaude.version, srcAgy.version);
  });

  it("AC-07: session.md template (< 55 lines header) and sdd-session track Orchestrator & Subagents models", () => {
    const { content, lines } = readLines("core/templates/session.md");
    const logIdx = lines.findIndex((l) => l.startsWith("## Interaction Log"));
    assert.ok(logIdx > 0 && logIdx + 1 <= 55, `## Interaction Log must start <= line 55 (found ${logIdx + 1})`);

    assert.match(content, /Orchestrator \(Platform \/ Model\)/);
    assert.match(content, /Subagents & Models/);
    assert.match(content, /Models Used \(Orchestrator & Subagents\)/);

    const sessionSkill = readText("core/skills/sdd-session/SKILL.md");
    assert.match(sessionSkill, /Orchestrator \(Platform \/ Model\)/);
    assert.match(sessionSkill, /Subagents & Models/);
    assert.match(sessionSkill, /Models Used \(Orchestrator & Subagents\)/);
  });
});
