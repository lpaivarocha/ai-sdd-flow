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

describe("ai-sdd-flow — Project Health & Compliance Audit Skill (sdd-audit, v2.5.0)", () => {
  it("AC-01: core/skills/sdd-audit/SKILL.md stays within budgets and enforces read-only, evidence-backed, focused-lens audit", () => {
    const { content, lines } = readLines("core/skills/sdd-audit/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-audit/SKILL.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /^name:\s*sdd-audit$/m);

    const desc = parseSkillDescription(content);
    assert.ok(desc.length > 20, "sdd-audit description is too short");
    assert.ok(desc.length <= 140, `sdd-audit description has ${desc.length} chars (budget <= 140)`);

    // Hard rules: strictly read-only, never create .ai-works silently, Anti-Telephone, file:line evidence
    assert.match(content, /read-only|forbidden to edit production code/i);
    assert.match(content, /never create `\.ai-works\/` silently/i);
    assert.match(content, /Anti-Telephone|directly from disk/i);
    assert.match(content, /file:line/i);

    // Scope & explorer mapping + deterministic signals + scan-secrets (pending & tracked + masking)
    assert.match(content, /explorer/i);
    assert.match(content, /codebase-map\.md.*<= 150/i);
    assert.match(content, /scan-secrets/);
    assert.match(content, /git ls-files/);
    assert.match(content, /mask sensitive values/i);

    // Focused lenses against engineering-standards.md
    assert.match(content, /\.\.\/\.\.\/references\/engineering-standards\.md/);
    assert.match(content, /Focused Lenses/i);
    assert.match(content, /Specs, Docs & Architecture/);
    assert.match(content, /Clean Code & Real Tests/);
    assert.match(content, /Mental Mutation Check/);
    assert.match(content, /Enterprise Security & Production Readiness/);
    assert.match(content, /Perimeter/i);

    // Actionable report format + SDD handoff
    assert.match(content, /Healthy.*Needs Attention.*At Risk/);
    assert.match(content, /Blocker.*Major.*Minor/);
    assert.match(content, /Code Fixes/i);
    assert.match(content, /Remediation Roadmap/i);
    assert.match(content, /audit-report\.md/);
  });

  it("AC-02: doctor validates 10/10 skills and isolated build + install propagate sdd-audit to all 3 adapters", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ai-sdd-audit-"));
    const tmpDist = path.join(tmpDir, "dist");
    const tmpCfg = path.join(tmpDir, "user-config.json");
    const tmpProj = path.join(tmpDir, "sample-project");
    const env = { ...process.env, AI_SDD_FLOW_DIST_DIR: tmpDist, AI_SDD_FLOW_CONFIG: tmpCfg };

    try {
      const doctorOut = execFileSync(process.execPath, [INSTALL_CLI, "doctor"], {
        cwd: ROOT,
        env,
        encoding: "utf8",
      });
      assert.match(doctorOut, /\[OK\] Skills validated: 10\/10/);
      assert.match(doctorOut, /Doctor finished with 0 error\(s\)\./);

      execFileSync(process.execPath, [INSTALL_CLI, "build"], { cwd: ROOT, env, encoding: "utf8" });

      const src = readText("core/skills/sdd-audit/SKILL.md");
      for (const rel of [
        "antigravity/skills/sdd-audit/SKILL.md",
        "copilot/.github/skills/sdd-audit/SKILL.md",
        "claude-code/.claude/skills/sdd-audit/SKILL.md",
      ]) {
        assert.equal(fs.readFileSync(path.join(tmpDist, rel), "utf8"), src, `Mismatch at ${rel}`);
      }

      fs.mkdirSync(tmpProj, { recursive: true });
      for (const platform of ["antigravity", "copilot", "claude"]) {
        execFileSync(process.execPath, [INSTALL_CLI, "install", platform, "--target", tmpProj], {
          cwd: ROOT,
          env,
          encoding: "utf8",
        });
      }
      const installedSkills = [
        path.join(tmpProj, ".agents", "plugins", "ai-sdd-flow", "skills", "sdd-audit", "SKILL.md"),
        path.join(tmpProj, ".github", "skills", "sdd-audit", "SKILL.md"),
        path.join(tmpProj, ".claude", "skills", "sdd-audit", "SKILL.md"),
      ];
      for (const installedSkillPath of installedSkills) {
        assert.equal(fs.readFileSync(installedSkillPath, "utf8"), src);
        const resolvedRef = path.resolve(
          path.dirname(installedSkillPath),
          "../../references/engineering-standards.md"
        );
        assert.equal(fs.existsSync(resolvedRef), true, `Broken relative reference at ${resolvedRef}`);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("AC-03: manifests are SemVer >= 2.5.0 and README, docs, and sdd-setup reflect 10 skills including sdd-audit", () => {
    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agy.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agy.version}"`);
    const [, major, minor] = m.map(Number);
    assert.ok(major > 2 || (major === 2 && minor >= 5), `Expected version >= 2.5.0, got ${agy.version}`);
    assert.equal(claude.version, agy.version);

    const setup = readText("core/skills/sdd-setup/SKILL.md");
    assert.match(setup, /10 skills/);

    const readme = readText("README.md");
    assert.match(readme, /`sdd-audit`/);
    assert.match(readme, /10 skills/);

    const overview = readText("docs/project/overview.md");
    assert.match(overview, /`sdd-audit`/);

    const arch = readText("docs/project/architecture.md");
    assert.match(arch, /10 skills/);

    const map = readLines("docs/project/codebase-map.md");
    assert.ok(map.lines.length <= 150, `codebase-map.md has ${map.lines.length} lines (budget <= 150)`);
    assert.match(map.content, /10 skills/);
    assert.match(map.content, /sdd-audit/);
  });
});
