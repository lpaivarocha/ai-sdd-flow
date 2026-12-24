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

describe("ai-sdd-flow — Optional UI HTML Mockup Discovery & Reference", () => {
  it("AC-01: sdd-spec suggests optional HTML mockup in scratch/ for new UI screens and stays <= 100 lines", () => {
    const { content, lines } = readLines("core/skills/sdd-spec/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-spec/SKILL.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /scratch\/mockup-.*html/i);
    assert.match(content, /ui-mockup-guide\.md/);
    assert.match(content, /optional|suggest|non-blocking/i);
  });

  it("AC-02: sdd-plan suggests optional HTML mockup in SDD Light, links ui-mockup-guide.md, and records UI Mockup Reference", () => {
    const { content, lines } = readLines("core/skills/sdd-plan/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-plan/SKILL.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /ui-mockup-guide\.md/);
    assert.match(content, /UI Mockup Reference/);
    assert.match(content, /scratch\/mockup-.*html/i);
  });

  it("AC-03: ui-mockup-guide.md defines self-contained HTML prototype, critical states, disposable contract, and ASCII fallback", () => {
    const { content, lines } = readLines("core/skills/sdd-plan/references/ui-mockup-guide.md");
    assert.ok(lines.length <= 80, `ui-mockup-guide.md has ${lines.length} lines (keep concise <= 80)`);
    assert.match(content, /scratch\/mockup-<screen>\.html/);
    assert.match(content, /default/i);
    assert.match(content, /loading/i);
    assert.match(content, /empty/i);
    assert.match(content, /error/i);
    assert.match(content, /disposable visual contract/i);
    assert.match(content, /ASCII|Markdown/i);
  });

  it("AC-04: core/templates/plan.md declares optional UI Mockup Reference field and README documents HTML mockup validation", () => {
    const planTpl = readText("core/templates/plan.md");
    assert.match(planTpl, /- \*\*UI Mockup Reference:\*\*.*`None`/);

    const readme = readText("README.md");
    assert.match(readme, /HTML.*prototype|HTML.*mockup/i);
    assert.match(readme, /scratch\//);
  });

  it("AC-05: plugin manifests are SemVer >= 2.1.0 and doctor/build propagate ui-mockup-guide.md and plan.md to dist/*", () => {
    const agy = JSON.parse(readText("adapters/antigravity/plugin.json"));
    const claude = JSON.parse(readText("adapters/claude-code/plugin.json"));
    const m = String(agy.version || "").match(/^(\d+)\.(\d+)\.(\d+)$/);
    assert.ok(m, `Expected SemVer x.y.z, got "${agy.version}"`);
    const [, major, minor] = m.map(Number);
    assert.ok(major > 2 || (major === 2 && minor >= 1), `Expected version >= 2.1.0, got ${agy.version}`);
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

    const guideSrc = readText("core/skills/sdd-plan/references/ui-mockup-guide.md");
    for (const target of [
      "dist/antigravity/skills/sdd-plan/references/ui-mockup-guide.md",
      "dist/copilot/.github/skills/sdd-plan/references/ui-mockup-guide.md",
      "dist/claude-code/.claude/skills/sdd-plan/references/ui-mockup-guide.md",
    ]) {
      assert.equal(readText(target), guideSrc, `Propagated ui-mockup-guide.md mismatch at ${target}`);
    }

    assert.equal(JSON.parse(readText("dist/antigravity/plugin.json")).version, agy.version);
    assert.equal(JSON.parse(readText("dist/claude-code/.claude-plugin/plugin.json")).version, agy.version);
  });
});
