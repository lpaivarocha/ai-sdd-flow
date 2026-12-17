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

describe("ai-sdd-flow — Mandatory Documentation & README Review Checklist", () => {
  it("AC-01: sdd-ship Step 2 includes explicit checklist for README.md, docs/project/*, docs/adr/* and no-op note", () => {
    const { content, lines } = readLines("core/skills/sdd-ship/SKILL.md");
    assert.ok(lines.length <= 100, `sdd-ship/SKILL.md has ${lines.length} lines (budget <= 100)`);

    const step2 = content.match(/### 2\.[\s\S]*?(?=### 3\.)/);
    assert.ok(step2, "Missing Step 2 in sdd-ship/SKILL.md");
    assert.match(step2[0], /README\.md/);
    assert.match(step2[0], /docs\/project\/overview\.md/);
    assert.match(step2[0], /architecture\.md/);
    assert.match(step2[0], /codebase-map\.md.*<= 150 linhas/);
    assert.match(step2[0], /docs\/adr\//);
    assert.match(step2[0], /Status: Accepted/);
    assert.match(step2[0], /Docs revisadas — sem necessidade de atualização/);
  });

  it("AC-02: core/AGENTS.md Fast-Track includes short reminder to review README/docs", () => {
    const { content, lines } = readLines("core/AGENTS.md");
    assert.ok(lines.length <= 120, `core/AGENTS.md has ${lines.length} lines (budget <= 120)`);

    const fastTrackLine = lines.find((line) => line.includes("Fast-Track"));
    assert.ok(fastTrackLine, "Missing Fast-Track rule in core/AGENTS.md");
    assert.match(fastTrackLine, /revisar docs\/README/i);
  });

  it("AC-03: README.md documents Execution Mode, Base Branch, automatic PR, and docs/README review", () => {
    const readme = readText("README.md");
    assert.match(readme, /Execution Mode/);
    assert.match(readme, /Autonomous/);
    assert.match(readme, /Supervised/);
    assert.match(readme, /Base Branch/);
    assert.match(readme, /gh pr create/i);
    assert.match(readme, /README\.md.*docs\//i);
  });

  it("AC-04: doctor and build succeed and propagate updated sdd-ship and core/AGENTS.md to dist/*", () => {
    const doctorOut = execFileSync(process.execPath, [INSTALL_CLI, "doctor"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.match(doctorOut, /Doctor finished with 0 error\(s\)\./);

    execFileSync(process.execPath, [INSTALL_CLI, "build"], {
      cwd: ROOT,
      encoding: "utf8",
    });

    const shipSrc = readText("core/skills/sdd-ship/SKILL.md");
    for (const target of [
      "dist/antigravity/skills/sdd-ship/SKILL.md",
      "dist/copilot/.github/skills/sdd-ship/SKILL.md",
      "dist/claude-code/.claude/skills/sdd-ship/SKILL.md",
    ]) {
      assert.equal(readText(target), shipSrc, `Propagated sdd-ship mismatch at ${target}`);
    }

    const coreRules = readText("core/AGENTS.md");
    assert.equal(readText("dist/antigravity/rules/AGENTS.md"), coreRules);
  });
});
