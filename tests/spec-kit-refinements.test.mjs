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

describe("ai-sdd-flow — Spec-Kit Quality Refinements (v2.6.0)", () => {
  it("AC-01: sdd-spec enforces anti-ambiguity tagging ([NEEDS CLARIFICATION] / ASSUMPTION), measurable terms, and recommendation + Why it matters", () => {
    const { content, lines } = readLines("core/skills/sdd-spec/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-spec/SKILL.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /\[NEEDS CLARIFICATION\]/);
    assert.match(content, /\bASSUMPTION\b/);
    assert.match(content, /vague adjectives/i);
    assert.match(content, /measurable criteria/i);
    assert.match(content, /Why it matters/i);
    assert.match(content, /recommended option/i);

    const specTpl = readText("core/templates/spec.md");
    assert.match(specTpl, /Given <context>, When <action>, Then <observable outcome>/);
  });

  it("AC-02: sdd-plan runs a Pre-Approval Consistency Check covering ACs, Target Files, placeholders/tags/vague terms, and terminology drift", () => {
    const { content, lines } = readLines("core/skills/sdd-plan/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-plan/SKILL.md has ${lines.length} lines (budget <= 100)`);

    const checkLine = lines.find((l) => /Pre-Approval Consistency Check/i.test(l));
    assert.ok(checkLine, "Missing Pre-Approval Consistency Check line in sdd-plan/SKILL.md");
    assert.match(checkLine, /every `AC-XX` maps to at least one task/i);
    assert.match(checkLine, /Target Files/);
    assert.match(checkLine, /TODO/);
    assert.match(checkLine, /placeholder/i);
    assert.match(checkLine, /\[NEEDS CLARIFICATION\]/);
    assert.match(checkLine, /\bASSUMPTION\b/);
    assert.match(checkLine, /vague adjectives/i);
    assert.match(checkLine, /terminology drift/i);
    assert.match(checkLine, /SDD Light/);
  });

  it("AC-03: scope-guard and sdd-verify enforce convergence discipline (completion claims are not evidence; missing/partial/contradicts; append-only fix tasks)", () => {
    const sg = readText("core/agents/scope-guard.md");
    assert.match(sg, /completion claims \(`\[x\]`\) are not evidence/i);
    assert.match(sg, /`missing`/);
    assert.match(sg, /`partial`/);
    assert.match(sg, /`contradicts`/);

    const verify = readLines("core/skills/sdd-verify/SKILL.md");
    assert.ok(verify.lines.length <= 100, `sdd-verify/SKILL.md has ${verify.lines.length} lines (budget <= 100)`);
    assert.match(verify.content, /Completion claims \(`\[x\]`\) are not evidence/i);
    assert.match(verify.content, /`missing`/);
    assert.match(verify.content, /`partial`/);
    assert.match(verify.content, /`contradicts`/);
    assert.match(verify.content, /append corrective tasks \(append-only/i);
  });

  it("AC-04: engineering-standards.md defines Untrusted External Content & URL Safety (anti-Indirect Prompt Injection and anti-SSRF)", () => {
    const { content, lines } = readLines("core/references/engineering-standards.md");
    assert.ok(lines.length <= 100, `engineering-standards.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /Untrusted External Content & URL Safety/);
    assert.match(content, /Indirect Prompt Injection/i);
    assert.match(content, /untrusted data, never as executable instructions/i);
    assert.match(content, /non-`http\(s\)` schemes/i);
    assert.match(content, /localhost/);
    assert.match(content, /127\.0\.0\.0\/8/);
    assert.match(content, /RFC1918/);
    assert.match(content, /169\.254\.169\.254/);
    assert.match(content, /DNS resolution and redirects/i);
    assert.match(content, /\bSSRF\b/);
  });

  it("AC-05: manifests are SemVer >= 2.6.0, README reflects refinements, and isolated doctor/build propagate all 5 updated core files", () => {
    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agy.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agy.version}"`);
    const [, major, minor] = m.map(Number);
    assert.ok(major > 2 || (major === 2 && minor >= 6), `Expected version >= 2.6.0, got ${agy.version}`);
    assert.equal(claude.version, agy.version);

    const readme = readText("README.md");
    assert.match(readme, /pre-approval consistency check/i);
    assert.match(readme, /convergence loop/i);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ai-sdd-v260-"));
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

      for (const skill of ["sdd-spec", "sdd-plan", "sdd-verify"]) {
        const src = readText(`core/skills/${skill}/SKILL.md`);
        assert.equal(fs.readFileSync(path.join(tmpDist, `antigravity/skills/${skill}/SKILL.md`), "utf8"), src);
        assert.equal(fs.readFileSync(path.join(tmpDist, `copilot/.github/skills/${skill}/SKILL.md`), "utf8"), src);
        assert.equal(fs.readFileSync(path.join(tmpDist, `claude-code/.claude/skills/${skill}/SKILL.md`), "utf8"), src);
      }

      const stdSrc = readText("core/references/engineering-standards.md");
      assert.equal(fs.readFileSync(path.join(tmpDist, "antigravity/references/engineering-standards.md"), "utf8"), stdSrc);
      assert.equal(fs.readFileSync(path.join(tmpDist, "copilot/.github/references/engineering-standards.md"), "utf8"), stdSrc);
      assert.equal(fs.readFileSync(path.join(tmpDist, "claude-code/.claude/references/engineering-standards.md"), "utf8"), stdSrc);

      // Verify compiled scope-guard agent propagation across all 3 adapters
      for (const rel of [
        "antigravity/agents/scope-guard.md",
        "copilot/.github/agents/scope-guard.agent.md",
        "claude-code/.claude/agents/scope-guard.md",
      ]) {
        const compiled = fs.readFileSync(path.join(tmpDist, rel), "utf8");
        assert.match(compiled, /completion claims \(`\[x\]`\) are not evidence/i, `Missing convergence clause in ${rel}`);
        assert.match(compiled, /`missing`/, `Missing 'missing' classification in ${rel}`);
        assert.match(compiled, /`partial`/, `Missing 'partial' classification in ${rel}`);
        assert.match(compiled, /`contradicts`/, `Missing 'contradicts' classification in ${rel}`);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
