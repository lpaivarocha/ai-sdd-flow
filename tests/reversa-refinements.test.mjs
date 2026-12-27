import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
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

describe("ai-sdd-flow — Reversa-Inspired Quality Refinements (v2.6.2)", () => {
  it("AC-01: explorer.md and sdd-audit/SKILL.md enforce CONFIRMED/INFERRED/GAP confidence tagging", () => {
    const explorer = readText("core/agents/explorer.md");
    assert.match(explorer, /`CONFIRMED`/);
    assert.match(explorer, /file:line/i);
    assert.match(explorer, /`INFERRED`/);
    assert.match(explorer, /`GAP`/);

    const audit = readLines("core/skills/sdd-audit/SKILL.md");
    assert.ok(audit.lines.length <= 100, `sdd-audit/SKILL.md has ${audit.lines.length} lines (budget <= 100)`);
    assert.match(audit.content, /`CONFIRMED`/);
    assert.match(audit.content, /`INFERRED`/);
    assert.match(audit.content, /`GAP`/);
  });

  it("AC-02: sdd-audit prioritizes Remediation Roadmap by hotpath ROI and engineering-standards requires characterization tests before refactoring untested legacy code", () => {
    const audit = readLines("core/skills/sdd-audit/SKILL.md");
    const roadmapLine = audit.lines.find((l) => l.includes("**Remediation Roadmap:**"));
    assert.ok(roadmapLine, "Missing Remediation Roadmap line in sdd-audit/SKILL.md");
    assert.match(roadmapLine, /ROI/i);
    assert.match(roadmapLine, /hotpath/i);
    assert.match(roadmapLine, /not aesthetics/i);

    const std = readLines("core/references/engineering-standards.md");
    assert.ok(std.lines.length <= 100, `engineering-standards.md has ${std.lines.length} lines (budget <= 100)`);
    assert.match(std.content, /characterization tests/i);
    assert.match(std.content, /safety net/i);
    assert.match(std.content, /refactoring untested/i);
  });

  it("AC-03: core/AGENTS.md stays <= 3200 chars and defines overridable default escalation out of Fast-Track for sensitive changes", () => {
    const agents = readLines("core/AGENTS.md");
    assert.ok(agents.lines.length <= 120, `core/AGENTS.md has ${agents.lines.length} lines (budget <= 120)`);
    assert.ok(agents.content.length <= 3200, `core/AGENTS.md has ${agents.content.length} chars (budget <= 3200)`);

    const fastTrackLine = agents.lines.find((l) => l.includes("Fast-Track"));
    assert.ok(fastTrackLine, "Missing Fast-Track rule in core/AGENTS.md");
    assert.match(fastTrackLine, /SDD Light/);
    assert.match(fastTrackLine, /auth\/payments/i);
    assert.match(fastTrackLine, /schema\/API/i);
    assert.match(fastTrackLine, /new deps/i);
    assert.match(fastTrackLine, /unless overridden/i);
  });

  it("AC-04: manifests are SemVer >= 2.6.2 and isolated doctor/build propagate all 4 updated core files across all 3 adapters", () => {
    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agy.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agy.version}"`);
    const [, major, minor, patch] = m.map(Number);
    assert.ok(
      major > 2 || (major === 2 && minor > 6) || (major === 2 && minor === 6 && patch >= 2),
      `Expected version >= 2.6.2, got ${agy.version}`
    );
    assert.equal(claude.version, agy.version);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ai-sdd-v262-"));
    const tmpDist = path.join(tmpDir, "dist");
    const tmpCfg = path.join(tmpDir, "user-config.json");
    const env = { ...process.env, AI_SDD_FLOW_DIST_DIR: tmpDist, AI_SDD_FLOW_CONFIG: tmpCfg };

    try {
      const doctorOut = execFileSync(process.execPath, [INSTALL_CLI, "doctor"], {
        cwd: ROOT,
        env,
        encoding: "utf8",
      });
      assert.match(doctorOut, /Doctor finished with 0 error\(s\)\./);

      execFileSync(process.execPath, [INSTALL_CLI, "build"], { cwd: ROOT, env, encoding: "utf8" });

      const agentsSrc = readText("core/AGENTS.md");
      assert.equal(fs.readFileSync(path.join(tmpDist, "antigravity/rules/AGENTS.md"), "utf8"), agentsSrc);
      assert.equal(fs.readFileSync(path.join(tmpDist, "claude-code/.claude/AGENTS.md"), "utf8"), agentsSrc);
      assert.ok(fs.readFileSync(path.join(tmpDist, "copilot/.github/copilot-instructions.md"), "utf8").includes(agentsSrc));

      const auditSrc = readText("core/skills/sdd-audit/SKILL.md");
      assert.equal(fs.readFileSync(path.join(tmpDist, "antigravity/skills/sdd-audit/SKILL.md"), "utf8"), auditSrc);
      assert.equal(fs.readFileSync(path.join(tmpDist, "copilot/.github/skills/sdd-audit/SKILL.md"), "utf8"), auditSrc);
      assert.equal(fs.readFileSync(path.join(tmpDist, "claude-code/.claude/skills/sdd-audit/SKILL.md"), "utf8"), auditSrc);

      const stdSrc = readText("core/references/engineering-standards.md");
      assert.equal(fs.readFileSync(path.join(tmpDist, "antigravity/references/engineering-standards.md"), "utf8"), stdSrc);
      assert.equal(fs.readFileSync(path.join(tmpDist, "copilot/.github/references/engineering-standards.md"), "utf8"), stdSrc);
      assert.equal(fs.readFileSync(path.join(tmpDist, "claude-code/.claude/references/engineering-standards.md"), "utf8"), stdSrc);

      // Verify compiled explorer agent across all 3 adapters
      for (const rel of [
        "antigravity/agents/explorer.md",
        "copilot/.github/agents/explorer.agent.md",
        "claude-code/.claude/agents/explorer.md",
      ]) {
        const compiled = fs.readFileSync(path.join(tmpDist, rel), "utf8");
        assert.match(compiled, /`CONFIRMED`/, `Missing CONFIRMED tag in ${rel}`);
        assert.match(compiled, /`INFERRED`/, `Missing INFERRED tag in ${rel}`);
        assert.match(compiled, /`GAP`/, `Missing GAP tag in ${rel}`);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
