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

function extractSection(markdown, headingPrefix, nextHeadingPrefix) {
  const start = markdown.indexOf(headingPrefix);
  assert.ok(start >= 0, `Missing section "${headingPrefix}"`);
  if (!nextHeadingPrefix) return markdown.slice(start);
  const end = markdown.indexOf(nextHeadingPrefix, start + headingPrefix.length);
  assert.ok(end > start, `Missing following section "${nextHeadingPrefix}"`);
  return markdown.slice(start, end);
}

describe("ai-sdd-flow — Proportional Architecture, Thin Entrypoints & Boundary Litmus Test (v2.7.0)", () => {
  it("AC-01: engineering-standards.md defines Thin Entrypoints, Boundary Litmus Test, Proportional Architecture (3 axes), and Resilience + Perimeter Scaling", () => {
    const { content, lines } = readLines("core/references/engineering-standards.md");
    assert.ok(lines.length <= 100, `engineering-standards.md has ${lines.length} lines (budget <= 100)`);
    assert.ok(!/App\.tsx/i.test(content), "engineering-standards.md should use universal principles instead of App.tsx patchwork");
    assert.match(content, /\bsdd-init\b/);

    // Scope architecture assertions strictly to Section 2 (prevents false positives against Section 3/6)
    const archSection = extractSection(content, "## 2.", "## 3.");

    // Universal Thin Entrypoints / Delivery Shell + Boundary Litmus Test + justified script exception
    assert.match(archSection, /Thin Entrypoints/i);
    assert.match(archSection, /delivery shell/i);
    assert.match(archSection, /Boundary Litmus Test/i);
    assert.match(archSection, /without booting/i);
    assert.match(archSection, /web server/i);
    assert.match(archSection, /UI framework/i);
    assert.match(archSection, /\bCLI\b/);
    assert.match(archSection, /real database/i);
    assert.match(archSection, /trivial script\/prototype/i);

    // Proportional Architecture calibrated by project profile across all 3 universal axes
    assert.match(archSection, /Proportional Architecture/i);
    assert.match(archSection, /project profile/i);
    assert.match(archSection, /\bscript\b/i);
    assert.match(archSection, /\bprototype\b/i);
    assert.match(archSection, /\benterprise\b/i);
    assert.match(archSection, /\bportfolio\b/i);
    assert.match(archSection, /Boundaries & Dependencies/i);
    assert.match(archSection, /\bLayered\b/i);
    assert.match(archSection, /\bHexagonal\b/i);
    assert.match(archSection, /Ports\s*&\s*Adapters/i);
    assert.match(archSection, /\bRepository\b/i);
    assert.match(archSection, /persistence abstraction/i);
    assert.match(archSection, /Dependency Injection\b/i);
    assert.match(archSection, /\bFactory\b/i);
    assert.match(archSection, /\bAdapter\b/i);
    assert.match(archSection, /Communication & Contracts/i);
    assert.match(archSection, /event-driven/i);
    assert.match(archSection, /\bPub-Sub\b/i);
    assert.match(archSection, /\bObserver\b/i);
    assert.match(archSection, /Resilience & Scaling/i);

    // Scope Production Readiness assertions strictly to Section 6
    const prodSection = extractSection(content, "## 6.");
    assert.match(prodSection, /retries with exponential backoff and jitter/i);
    assert.match(prodSection, /transient\/idempotent/i);
    assert.match(prodSection, /circuit breakers?/i);
    assert.match(prodSection, /\bstateless\b/i);
    assert.match(prodSection, /perimeter infrastructure[\s\S]*load balancing and redundancy/i);
  });

  it("AC-02: sdd-init/SKILL.md and core/templates/architecture.md capture project profile and the 3 architectural axes upfront", () => {
    const init = readLines("core/skills/sdd-init/SKILL.md");
    assert.ok(init.lines.length <= 100, `sdd-init/SKILL.md has ${init.lines.length} lines (budget <= 100)`);
    assert.match(init.content, /\.\.\/\.\.\/references\/engineering-standards\.md/);
    assert.match(init.content, /project profile/i);
    assert.match(init.content, /3 architectural axes/i);
    assert.match(init.content, /\bLayered\b/i);
    assert.match(init.content, /\bHexagonal\b/i);
    assert.match(init.content, /Ports\s*&\s*Adapters/i);
    assert.match(init.content, /persistence abstraction/i);
    assert.match(init.content, /\bPub-Sub\b/i);
    assert.match(init.content, /Resilience & Scaling/i);
    assert.match(init.content, /perimeter scaling/i);
    assert.match(init.content, /docs\/project\/architecture\.md/);
    assert.match(init.content, /\bADR\b/);

    const archTpl = readText("core/templates/architecture.md");
    const styleSec = extractSection(archTpl, "## Architectural Style & Project Profile", "## High-Level Structure");
    assert.match(styleSec, /Project Profile/i);
    assert.match(styleSec, /Layered/i);
    assert.match(styleSec, /Hexagonal/i);
    assert.match(styleSec, /Ports\s*&\s*Adapters/i);

    const boundSec = extractSection(archTpl, "## Boundaries, Dependency Rules & Key Patterns", "## Communication, Resilience & Scaling");
    assert.match(boundSec, /Thin Entrypoints/i);
    assert.match(boundSec, /Boundary Litmus Test/i);
    assert.match(boundSec, /without booting/i);
    assert.match(boundSec, /Repositories\/Adapters/i);
    assert.match(boundSec, /Dependency Injection/i);

    const commSec = extractSection(archTpl, "## Communication, Resilience & Scaling", "## Key Integrations");
    assert.match(commSec, /\bPub-Sub\b/i);
    assert.match(commSec, /\bObserver\b/i);
    assert.match(commSec, /exponential backoff/i);
    assert.match(commSec, /circuit breakers?/i);
    assert.match(commSec, /\bstateless\b/i);
    assert.match(commSec, /Perimeter \/ Infrastructure/i);
    assert.match(commSec, /Load balancing/i);
    assert.match(commSec, /redundancy/i);
  });

  it("AC-03: architect.md, reviewer.md, and sdd-implement/SKILL.md enforce proportional architecture and universal Boundary Litmus Test without App.tsx patchwork", () => {
    const architect = readText("core/agents/architect.md");
    assert.ok(!/App\.tsx/i.test(architect), "architect.md should not contain App.tsx patchwork");
    assert.match(architect, /Proportional Architecture/i);
    assert.match(architect, /project profile/i);
    assert.match(architect, /docs\/project\/architecture\.md/);
    assert.match(architect, /Thin Entrypoints/i);
    assert.match(architect, /Boundary Litmus Test/i);
    assert.match(architect, /\bLayered\b/i);
    assert.match(architect, /\bHexagonal\b/i);
    assert.match(architect, /Ports\s*&\s*Adapters/i);
    assert.match(architect, /\bPub-Sub\b/i);
    assert.match(architect, /retries with backoff/i);
    assert.match(architect, /circuit breakers?/i);
    assert.match(architect, /\bstatelessness\b/i);
    assert.match(architect, /load balancing\/redundancy/i);

    const reviewer = readText("core/agents/reviewer.md");
    assert.ok(!/App\.tsx/i.test(reviewer), "reviewer.md should use universal Boundary Litmus Test instead of App.tsx patchwork");
    assert.match(reviewer, /Thin Entrypoints/i);
    assert.match(reviewer, /Boundary Litmus Test/i);
    assert.match(reviewer, /without booting/i);
    assert.match(reviewer, /boundary leaks/i);
    assert.match(reviewer, /delivery shells/i);
    assert.match(reviewer, /trivial script\/prototype/i);
    assert.match(reviewer, /God Files? \/ Architectural Collapse/i);
    assert.match(reviewer, /retries with exponential backoff/i);
    assert.match(reviewer, /circuit breakers?/i);
    assert.match(reviewer, /\bstatelessness\b/i);

    const impl = readLines("core/skills/sdd-implement/SKILL.md");
    assert.ok(impl.lines.length <= 100, `sdd-implement/SKILL.md has ${impl.lines.length} lines (budget <= 100)`);
    assert.ok(!/App\.tsx/i.test(impl.content), "sdd-implement/SKILL.md should avoid hardcoded App.tsx patchwork");
    assert.match(impl.content, /thin entrypoints/i);
    assert.match(impl.content, /Boundary Litmus Test/i);
    assert.match(impl.content, /God File/i);
  });

  it("AC-04: README.md reflects proportional architecture & Boundary Litmus Test, and manifests are bumped to 2.7.0", () => {
    const readme = readText("README.md");
    assert.match(readme, /proportional architecture/i);
    assert.match(readme, /Boundary Litmus Test/i);
    assert.match(readme, /thin entrypoints/i);

    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    assert.equal(agy.version, "2.7.0");
    assert.equal(claude.version, "2.7.0");
  });

  it("AC-05: doctor passes (core/AGENTS.md <= 3200 chars) and isolated build propagates all updated core files and 2.7.0 manifests across all 3 adapters", () => {
    const agents = readLines("core/AGENTS.md");
    assert.ok(agents.lines.length <= 120, `core/AGENTS.md has ${agents.lines.length} lines`);
    assert.ok(agents.content.length <= 3200, `core/AGENTS.md has ${agents.content.length} chars (budget <= 3200)`);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ai-sdd-prop-arch-"));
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

      // Compiled plugin manifests propagate 2.7.0
      assert.equal(JSON.parse(fs.readFileSync(path.join(tmpDist, "antigravity/plugin.json"), "utf8")).version, "2.7.0");
      assert.equal(
        JSON.parse(fs.readFileSync(path.join(tmpDist, "claude-code/.claude-plugin/plugin.json"), "utf8")).version,
        "2.7.0"
      );

      const standardsSrc = readText("core/references/engineering-standards.md");
      const initSrc = readText("core/skills/sdd-init/SKILL.md");
      const implSrc = readText("core/skills/sdd-implement/SKILL.md");
      const archTplSrc = readText("core/templates/architecture.md");

      for (const [src, rels] of [
        [
          standardsSrc,
          [
            "antigravity/references/engineering-standards.md",
            "copilot/.github/references/engineering-standards.md",
            "claude-code/.claude/references/engineering-standards.md",
          ],
        ],
        [
          initSrc,
          [
            "antigravity/skills/sdd-init/SKILL.md",
            "copilot/.github/skills/sdd-init/SKILL.md",
            "claude-code/.claude/skills/sdd-init/SKILL.md",
          ],
        ],
        [
          implSrc,
          [
            "antigravity/skills/sdd-implement/SKILL.md",
            "copilot/.github/skills/sdd-implement/SKILL.md",
            "claude-code/.claude/skills/sdd-implement/SKILL.md",
          ],
        ],
        [
          archTplSrc,
          [
            "antigravity/templates/architecture.md",
            "antigravity/skills/sdd-init/references/templates/architecture.md",
            "copilot/.github/skills/sdd-init/references/templates/architecture.md",
            "claude-code/.claude/skills/sdd-init/references/templates/architecture.md",
          ],
        ],
      ]) {
        for (const rel of rels) {
          assert.equal(fs.readFileSync(path.join(tmpDist, rel), "utf8"), src, `Mismatch at ${rel}`);
        }
      }

      for (const rel of [
        "antigravity/agents/architect.md",
        "copilot/.github/agents/architect.agent.md",
        "claude-code/.claude/agents/architect.md",
      ]) {
        const compiled = fs.readFileSync(path.join(tmpDist, rel), "utf8");
        assert.match(compiled, /Proportional Architecture/i, `Missing Proportional Architecture in ${rel}`);
        assert.match(compiled, /Boundary Litmus Test/i, `Missing Boundary Litmus Test in ${rel}`);
        assert.match(compiled, /circuit breakers?/i, `Missing resilience controls in ${rel}`);
      }

      for (const rel of [
        "antigravity/agents/reviewer.md",
        "copilot/.github/agents/reviewer.agent.md",
        "claude-code/.claude/agents/reviewer.md",
      ]) {
        const compiled = fs.readFileSync(path.join(tmpDist, rel), "utf8");
        assert.match(compiled, /Boundary Litmus Test/i, `Missing Boundary Litmus Test in ${rel}`);
        assert.match(compiled, /God Files \/ Architectural Collapse/i, `Missing God File check in ${rel}`);
        assert.match(compiled, /circuit breakers?/i, `Missing resilience controls in ${rel}`);
        assert.ok(!/App\.tsx/i.test(compiled), `Unexpected App.tsx patchwork in ${rel}`);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
