import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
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

function runCli(args, env) {
  return spawnSync(process.execPath, [INSTALL_CLI, ...args], {
    cwd: ROOT,
    env,
    encoding: "utf8",
  });
}

describe("ai-sdd-flow — Engineering Standards Foundation & Adversarial Cross-Family Review (v2.4.0)", () => {
  it("AC-01: core/references/engineering-standards.md covers all 6 foundational engineering pillars concisely", () => {
    const { content, lines } = readLines("core/references/engineering-standards.md");
    assert.ok(lines.length <= 100, `engineering-standards.md has ${lines.length} lines (budget <= 100)`);

    assert.match(content, /No Sycophancy|Critical Discovery/i);
    assert.match(content, /UI\s*[≠!=]\s*Domain|Boundaries/i);
    assert.match(content, /God File/i);
    assert.match(content, /Clean Code|Stack Idioms/i);
    assert.match(content, /swallow.*error|silent.*catch|explicit error/i);
    assert.match(content, /Mental Mutation Check/i);
    assert.match(content, /coverage theater/i);
    assert.match(content, /IDOR|server-side.*authorization|AuthZ/i);
    assert.match(content, /non-public|public routes/i);
    assert.match(content, /parameterized queries/i);
    assert.match(content, /Perimeter/i);
    assert.match(content, /rate limiting/i);
    assert.match(content, /CORS/);
    assert.match(content, /CSP|HSTS/);
    assert.match(content, /idempoten/i);
    assert.match(content, /pagination/i);
    assert.match(content, /N\+1/);
    assert.match(content, /structured log/i);
    assert.match(content, /health check/i);
  });

  it("AC-02: core/AGENTS.md prioritizes quality; skills, architect, and plan.md link unambiguous relative paths", () => {
    const agents = readLines("core/AGENTS.md");
    assert.ok(agents.lines.length <= 120, `core/AGENTS.md has ${agents.lines.length} lines`);
    assert.ok(agents.content.length <= 3200, `core/AGENTS.md has ${agents.content.length} chars (budget <= 3200)`);
    assert.match(agents.content, /quality.*outweighs|never.*sacrifice.*quality/i);

    const spec = readLines("core/skills/sdd-spec/SKILL.md");
    assert.ok(spec.lines.length <= 100, `sdd-spec has ${spec.lines.length} lines`);
    assert.match(spec.content, /No Sycophancy|Critical Partner/i);
    assert.match(spec.content, /\.\.\/\.\.\/references\/engineering-standards\.md/);

    const planSkill = readLines("core/skills/sdd-plan/SKILL.md");
    assert.ok(planSkill.lines.length <= 100, `sdd-plan has ${planSkill.lines.length} lines`);
    assert.match(planSkill.content, /\.\.\/\.\.\/references\/engineering-standards\.md/);
    assert.match(planSkill.content, /Perimeter/i);

    const architect = readText("core/agents/architect.md");
    assert.match(architect, /\.\.\/references\/engineering-standards\.md/);
    assert.match(architect, /Perimeter/);

    const planTpl = readText("core/templates/plan.md");
    assert.match(planTpl, /## Security & Production Readiness/);
  });

  it("AC-03: sdd-implement, scope-guard, and reviewer enforce anti-God File decomposition, Mental Mutation Check, and adversarial review", () => {
    const impl = readLines("core/skills/sdd-implement/SKILL.md");
    assert.ok(impl.lines.length <= 100, `sdd-implement has ${impl.lines.length} lines`);
    assert.match(impl.content, /God File/i);
    assert.match(impl.content, /\.\.\/\.\.\/references\/engineering-standards\.md/);

    const sg = readText("core/agents/scope-guard.md");
    assert.match(sg, /Missing Planned Files \/ Architectural Collapse/);
    assert.match(sg, /CREATE/);

    const rev = readText("core/agents/reviewer.md");
    assert.match(rev, /Assume defects exist|adversarial/i);
    assert.match(rev, /\.\.\/references\/engineering-standards\.md/);
    assert.match(rev, /Mental Mutation Check/i);
    assert.match(rev, /God Files? \/ Architectural Collapse/i);
  });

  it("AC-04: doctor checks engineering-standards.md and isolated build + install propagate references/ to all 3 adapters", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ai-sdd-refs-"));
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
      assert.match(doctorOut, /\[OK\] core\/references\/engineering-standards\.md/);
      assert.match(doctorOut, /Doctor finished with 0 error\(s\)\./);

      execFileSync(process.execPath, [INSTALL_CLI, "build"], { cwd: ROOT, env, encoding: "utf8" });

      const src = readText("core/references/engineering-standards.md");
      for (const rel of [
        "antigravity/references/engineering-standards.md",
        "copilot/.github/references/engineering-standards.md",
        "claude-code/.claude/references/engineering-standards.md",
      ]) {
        assert.equal(fs.readFileSync(path.join(tmpDist, rel), "utf8"), src, `Mismatch at ${rel}`);
      }

      // Verify `install` actually copies references/ into target project for all 3 platforms
      fs.mkdirSync(tmpProj, { recursive: true });
      for (const platform of ["antigravity", "copilot", "claude"]) {
        execFileSync(process.execPath, [INSTALL_CLI, "install", platform, "--target", tmpProj], {
          cwd: ROOT,
          env,
          encoding: "utf8",
        });
      }
      assert.equal(
        fs.readFileSync(path.join(tmpProj, ".agents", "plugins", "ai-sdd-flow", "references", "engineering-standards.md"), "utf8"),
        src
      );
      assert.equal(
        fs.readFileSync(path.join(tmpProj, ".github", "references", "engineering-standards.md"), "utf8"),
        src
      );
      assert.equal(
        fs.readFileSync(path.join(tmpProj, ".claude", "references", "engineering-standards.md"), "utf8"),
        src
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("AC-05: per-platform --reviewer-model validates inputs, preserves archiveRepo, isolates platforms/agents, and restores defaults", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ai-sdd-reviewer-cfg-"));
    const cfgFile = path.join(tmpDir, "user-config.json");
    const tmpDist = path.join(tmpDir, "dist");
    const archivePath = path.join(tmpDir, "history-repo");
    const env = { ...process.env, AI_SDD_FLOW_CONFIG: cfgFile, AI_SDD_FLOW_DIST_DIR: tmpDist };

    const agyMap = JSON.parse(readText("adapters/antigravity/model-map.json"));
    const claudeMap = JSON.parse(readText("adapters/claude-code/model-map.json"));
    const copilotMap = JSON.parse(readText("adapters/copilot/model-map.json"));

    try {
      // 1. Pre-populate archiveRepo and verify it is preserved across reviewer-model updates
      const initArchive = runCli(["config", "--archive-repo", archivePath], env);
      assert.equal(initArchive.status, 0, initArchive.stderr);

      // 2. Reject invalid flag invocations (missing value, blank, newline/quote/backtick injection, mutually exclusive, bad platform)
      assert.equal(runCli(["config", "--reviewer-model"], env).status, 1, "Must reject missing value");
      assert.equal(runCli(["config", "--reviewer-model", "   "], env).status, 1, "Must reject whitespace-only");
      assert.equal(runCli(["config", "--reviewer-model", "evil\nread_only: false"], env).status, 1, "Must reject newline");
      assert.equal(runCli(["config", "--reviewer-model", 'bad"quote'], env).status, 1, "Must reject double quote");
      assert.equal(runCli(["config", "--reviewer-model", "bad`tick"], env).status, 1, "Must reject backtick");
      assert.equal(
        runCli(["config", "--reviewer-model", "x", "--clear-reviewer-model"], env).status,
        1,
        "Must reject mutually exclusive flags"
      );
      assert.equal(
        runCli(["config", "--reviewer-model", "x", "--platform", "unknown-ide"], env).status,
        1,
        "Must reject unknown platform"
      );

      // 3. Set per-platform overrides (custom display name for antigravity + aliases for claude/copilot)
      const setAgy = runCli(["config", "--reviewer-model", "  Gemini Carbon (High)  "], env);
      assert.equal(setAgy.status, 0, setAgy.stderr);
      assert.match(setAgy.stdout, /Re-run.*build.*install antigravity/i);

      const setClaude = runCli(["config", "--reviewer-model", "claude-cross-model", "--platform", "claude"], env);
      assert.equal(setClaude.status, 0, setClaude.stderr);

      const setCopilot = runCli(["config", "--reviewer-model", "copilot-cross-model", "--platform", "copilot"], env);
      assert.equal(setCopilot.status, 0, setCopilot.stderr);

      const saved = JSON.parse(fs.readFileSync(cfgFile, "utf8"));
      assert.equal(saved.archiveRepo, path.resolve(archivePath), "Must preserve archiveRepo");
      assert.equal(saved.reviewerModels.antigravity, "Gemini Carbon (High)", "Must trim model name");
      assert.equal(saved.reviewerModels["claude-code"], "claude-cross-model");
      assert.equal(saved.reviewerModels.copilot, "copilot-cross-model");

      // 4. Verify doctor reflects configured reviewerModels
      const docOut = runCli(["doctor"], env);
      assert.equal(docOut.status, 0, docOut.stderr);
      assert.match(docOut.stdout, /Gemini Carbon \(High\)/);

      // 5. Build into isolated tmpDist and verify all 3 adapters apply override safely ONLY to reviewer
      assert.equal(runCli(["build"], env).status, 0);

      // Antigravity frontmatter must keep a safe tier ('pro') for custom display names so plugin loader never drops reviewer,
      // and emit a dedicated rules/reviewer-override.md without mutating skills/SKILL.md or rules/AGENTS.md
      assert.match(fs.readFileSync(path.join(tmpDist, "antigravity/agents/reviewer.md"), "utf8"), new RegExp(`^model:\\s*${agyMap.reasoning}$`, "m"));
      assert.match(
        fs.readFileSync(path.join(tmpDist, "antigravity/rules/reviewer-override.md"), "utf8"),
        /Model: "Gemini Carbon \(High\)"/
      );
      assert.equal(
        fs.readFileSync(path.join(tmpDist, "antigravity/rules/AGENTS.md"), "utf8"),
        readText("core/AGENTS.md"),
        "Override must not mutate rules/AGENTS.md"
      );
      for (const skill of ["sdd-verify", "sdd-audit"]) {
        assert.equal(
          fs.readFileSync(path.join(tmpDist, `antigravity/skills/${skill}/SKILL.md`), "utf8"),
          readText(`core/skills/${skill}/SKILL.md`),
          `Override must not mutate skills/${skill}/SKILL.md`
        );
      }
      assert.match(fs.readFileSync(path.join(tmpDist, "antigravity/agents/architect.md"), "utf8"), new RegExp(`^model:\\s*${agyMap.reasoning}$`, "m"));
      assert.match(fs.readFileSync(path.join(tmpDist, "antigravity/agents/explorer.md"), "utf8"), new RegExp(`^model:\\s*${agyMap.fast}$`, "m"));
      assert.match(fs.readFileSync(path.join(tmpDist, "antigravity/agents/scope-guard.md"), "utf8"), new RegExp(`^model:\\s*${agyMap.fast}$`, "m"));

      // Verify `install antigravity --target` deploys reviewer-override.md and removes stale override after clear + reinstall
      const tmpProj = path.join(tmpDir, "target-proj");
      fs.mkdirSync(tmpProj, { recursive: true });
      assert.equal(runCli(["install", "antigravity", "--target", tmpProj], env).status, 0);
      const installedOverride = path.join(tmpProj, ".agents", "plugins", "ai-sdd-flow", "rules", "reviewer-override.md");
      assert.equal(fs.existsSync(installedOverride), true, "Installed plugin must include reviewer-override.md");

      // Model name without explicit effort (e.g. 'Gemini Carbon') emits dynamic effort-matching instruction
      assert.equal(runCli(["config", "--reviewer-model", "Gemini Carbon", "--platform", "antigravity"], env).status, 0);
      assert.equal(runCli(["build"], env).status, 0);
      assert.match(fs.readFileSync(path.join(tmpDist, "antigravity/agents/reviewer.md"), "utf8"), new RegExp(`^model:\\s*${agyMap.reasoning}$`, "m"));
      const dynamicOverride = fs.readFileSync(path.join(tmpDist, "antigravity/rules/reviewer-override.md"), "utf8");
      assert.match(dynamicOverride, /matching the orchestrator's current effort level/i);
      assert.match(dynamicOverride, /"Gemini Carbon \(Low\)"/);
      assert.match(dynamicOverride, /"Gemini Carbon \(Medium\)"/);
      assert.match(dynamicOverride, /"Gemini Carbon \(High\)"/);

      // Valid Antigravity frontmatter tiers (e.g. 'flash', 'inherit') write directly into frontmatter without emitting reviewer-override.md
      for (const tierAlias of ["flash", "inherit"]) {
        assert.equal(runCli(["config", "--reviewer-model", tierAlias, "--platform", "antigravity"], env).status, 0);
        assert.equal(runCli(["build"], env).status, 0);
        assert.match(fs.readFileSync(path.join(tmpDist, "antigravity/agents/reviewer.md"), "utf8"), new RegExp(`^model:\\s*${tierAlias}$`, "m"));
        assert.equal(fs.existsSync(path.join(tmpDist, "antigravity/rules/reviewer-override.md")), false);
      }

      assert.match(fs.readFileSync(path.join(tmpDist, "claude-code/.claude/agents/reviewer.md"), "utf8"), /^model:\s*claude-cross-model$/m);
      assert.match(fs.readFileSync(path.join(tmpDist, "claude-code/.claude/agents/architect.md"), "utf8"), new RegExp(`^model:\\s*${claudeMap.reasoning}$`, "m"));

      assert.match(fs.readFileSync(path.join(tmpDist, "copilot/.github/agents/reviewer.agent.md"), "utf8"), /\(copilot-cross-model\)/);
      assert.ok(fs.readFileSync(path.join(tmpDist, "copilot/.github/agents/architect.agent.md"), "utf8").includes(copilotMap.reasoning));

      // 6. Clearing antigravity restores antigravity default, removes stale installed override, and preserves claude-code/copilot
      assert.equal(runCli(["config", "--clear-reviewer-model", "--platform", "antigravity"], env).status, 0);
      assert.equal(runCli(["install", "antigravity", "--target", tmpProj], env).status, 0);
      assert.equal(fs.existsSync(installedOverride), false, "Reinstall after clear must remove stale reviewer-override.md");
      assert.equal(runCli(["build"], env).status, 0);

      assert.match(fs.readFileSync(path.join(tmpDist, "antigravity/agents/reviewer.md"), "utf8"), new RegExp(`^model:\\s*${agyMap.reasoning}$`, "m"));
      assert.match(fs.readFileSync(path.join(tmpDist, "claude-code/.claude/agents/reviewer.md"), "utf8"), /^model:\s*claude-cross-model$/m);
      assert.match(fs.readFileSync(path.join(tmpDist, "copilot/.github/agents/reviewer.agent.md"), "utf8"), /\(copilot-cross-model\)/);

      // 7. Reject corrupted user config without silently overwriting it
      fs.writeFileSync(cfgFile, "{ broken json", "utf8");
      const corruptRun = runCli(["config", "--reviewer-model", "safe-model"], env);
      assert.equal(corruptRun.status, 1, "Must fail on corrupted user config instead of overwriting");
      assert.equal(fs.readFileSync(cfgFile, "utf8"), "{ broken json", "Must not clobber corrupted config");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("AC-06: manifests are SemVer >= 2.4.0 and README/docs/verify document engineering-standards and --reviewer-model", () => {
    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agy.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agy.version}"`);
    const [, major, minor] = m.map(Number);
    assert.ok(major > 2 || (major === 2 && minor >= 4), `Expected version >= 2.4.0, got ${agy.version}`);
    assert.equal(claude.version, agy.version);

    const readme = readText("README.md");
    assert.match(readme, /core\/references\/engineering-standards\.md/);
    assert.match(readme, /--reviewer-model/);

    const verify = readText("core/skills/sdd-verify/SKILL.md");
    assert.match(verify, /--reviewer-model/);

    const map = readLines("docs/project/codebase-map.md");
    assert.ok(map.lines.length <= 150, `codebase-map.md has ${map.lines.length} lines (budget <= 150)`);
    assert.match(map.content, /references\//);
  });
});
