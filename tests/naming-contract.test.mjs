import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const EXPECTED_SKILLS = [
  "sdd-audit",
  "sdd-implement",
  "sdd-init",
  "sdd-meta-author",
  "sdd-plan",
  "sdd-session",
  "sdd-setup",
  "sdd-ship",
  "sdd-spec",
  "sdd-verify",
];

function collectSourceFiles(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "dist" || entry.name === ".ai-works") {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(fullPath, results);
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

test("AC-01: repository source files contain no legacy ai-sdlc-kit or sdlc- references", () => {
  const files = collectSourceFiles(ROOT);
  const forbidden = /\b(?:ai-sdlc-kit|sdlc-|ai[- ]sdlc)/i;
  const offenders = [];

  for (const filePath of files) {
    if (path.resolve(filePath) === __filename) continue;
    const content = fs.readFileSync(filePath, "utf8");
    if (forbidden.test(content)) {
      offenders.push(path.relative(ROOT, filePath).replace(/\\/g, "/"));
    }
  }

  assert.deepEqual(
    offenders,
    [],
    `Found legacy references in: ${offenders.join(", ")}`
  );
});

test("AC-02: core/skills contains the 10 sdd-* skills with matching frontmatter names", () => {
  const skillsDir = path.join(ROOT, "core", "skills");
  const actualDirs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  assert.deepEqual(actualDirs, EXPECTED_SKILLS);

  for (const skill of EXPECTED_SKILLS) {
    const skillMd = path.join(skillsDir, skill, "SKILL.md");
    assert.equal(fs.existsSync(skillMd), true, `Missing ${skillMd}`);
    const content = fs.readFileSync(skillMd, "utf8");
    assert.match(content, new RegExp(`^name:\\s*${skill}\\s*$`, "m"));
  }
});

test("AC-02: core/AGENTS.md stays within the 120-line budget and uses AI SDD Flow", () => {
  const agentsPath = path.join(ROOT, "core", "AGENTS.md");
  const content = fs.readFileSync(agentsPath, "utf8");
  const lineCount = content.split(/\r?\n/).length;

  assert.ok(lineCount <= 120, `core/AGENTS.md has ${lineCount} lines (max 120)`);
  assert.match(content, /AI SDD Flow/);
});

test("AC-03: plugin manifests use ai-sdd-flow identifier", () => {
  const agyManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, "adapters", "antigravity", "plugin.json"), "utf8")
  );
  const claudeManifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, "adapters", "claude-code", "plugin.json"), "utf8")
  );

  assert.equal(agyManifest.name, "ai-sdd-flow");
  assert.equal(claudeManifest.name, "ai-sdd-flow");
});
