#!/usr/bin/env node
/**
 * ai-sdd-flow CLI (Zero-Dependency Node.js ESM)
 *
 * Commands:
 *   node scripts/install.mjs doctor
 *   node scripts/install.mjs build
 *   node scripts/install.mjs install antigravity [--global | --target <project-dir>]
 *   node scripts/install.mjs install copilot --target <project-dir>
 *   node scripts/install.mjs install claude --target <project-dir>
 *   node scripts/install.mjs config [--archive-repo <path>] [--reviewer-model <model> | --clear-reviewer-model] [--platform <antigravity|copilot|claude-code>]
 *   node scripts/install.mjs archive --work <work-dir> [--archive-repo <path>] [--project <name>]
 *   node scripts/install.mjs scan-secrets [--target <project-dir>]
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync, execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const CORE_DIR = path.join(ROOT, "core");
const ADAPTERS_DIR = path.join(ROOT, "adapters");
const customDistDir = process.env.AI_SDD_FLOW_DIST_DIR?.trim();
const DIST_DIR = customDistDir ? path.resolve(customDistDir) : path.join(ROOT, "dist");
const customUserCfg = process.env.AI_SDD_FLOW_CONFIG?.trim();
const USER_CONFIG_PATH = customUserCfg
  ? path.resolve(customUserCfg)
  : path.join(os.homedir(), ".ai-sdd-flow.json");
const VALID_PLATFORMS = new Set(["antigravity", "copilot", "claude-code"]);
const ANTIGRAVITY_FRONTMATTER_MODELS = new Set(["inherit", "flash_lite", "flash", "pro"]);

function normalizePlatform(raw) {
  if (raw === undefined) return "antigravity";
  if (typeof raw !== "string") return null;
  const val = raw.trim().toLowerCase();
  if (val === "claude") return "claude-code";
  return VALID_PLATFORMS.has(val) ? val : null;
}

function sanitizeModelName(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || /[\r\n\x00-\x1f\x7f"`]/.test(trimmed)) return null;
  return trimmed;
}

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyDirRecursive(src, dest) {
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function readUserConfig({ strict = false } = {}) {
  if (!fs.existsSync(USER_CONFIG_PATH)) return {};
  try {
    const parsed = readJson(USER_CONFIG_PATH);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Expected a JSON object");
    }
    return parsed;
  } catch (err) {
    if (strict) {
      throw new Error(`Invalid user config at ${USER_CONFIG_PATH}: ${err.message}`);
    }
    console.error(`[WARN] Ignoring invalid user config at ${USER_CONFIG_PATH}: ${err.message}`);
    return {};
  }
}

function writeUserConfig(data, removeKeys = []) {
  const existing = readUserConfig({ strict: true });
  const merged = { ...existing, ...data };
  for (const key of removeKeys) {
    delete merged[key];
  }
  ensureDir(path.dirname(USER_CONFIG_PATH));
  fs.writeFileSync(USER_CONFIG_PATH, JSON.stringify(merged, null, 2) + "\n", "utf8");
  return merged;
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { raw: "", meta: {}, body: markdown };
  const raw = match[1];
  const body = match[2];
  const meta = {};
  const lines = raw.split(/\r?\n/);
  let currentKey = null;
  for (const line of lines) {
    const keyMatch = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (keyMatch) {
      currentKey = keyMatch[1];
      const val = keyMatch[2].trim();
      meta[currentKey] = val === ">-" || val === "|" ? "" : val;
    } else if (currentKey && /^\s+/.test(line)) {
      meta[currentKey] = (meta[currentKey] ? meta[currentKey] + " " : "") + line.trim();
    }
  }
  return { raw, meta, body };
}

function resolveReviewerOverride(userCfg, platform) {
  const perPlatform = sanitizeModelName(userCfg?.reviewerModels?.[platform]);
  if (perPlatform) return perPlatform;
  return sanitizeModelName(userCfg?.reviewerModel);
}

function renderAgentForPlatform(agentMarkdown, platform, modelMap, userCfg = {}) {
  const { meta, body } = parseFrontmatter(agentMarkdown);
  const tier = meta.model_tier || "balanced";
  const userOverride = meta.name === "reviewer" ? resolveReviewerOverride(userCfg, platform) : null;
  const fallbackModel = modelMap.agent_overrides?.[meta.name] || modelMap[tier] || modelMap.balanced || "";
  const description = (meta.description || "").replace(/"/g, '\\"');

  if (platform === "antigravity") {
    const safeTierModel = ANTIGRAVITY_FRONTMATTER_MODELS.has(modelMap[tier])
      ? modelMap[tier]
      : ANTIGRAVITY_FRONTMATTER_MODELS.has(modelMap.balanced)
        ? modelMap.balanced
        : "pro";
    const frontmatterModel =
      userOverride && ANTIGRAVITY_FRONTMATTER_MODELS.has(userOverride)
        ? userOverride
        : ANTIGRAVITY_FRONTMATTER_MODELS.has(fallbackModel)
          ? fallbackModel
          : safeTierModel;
    return [
      "---",
      `name: ${meta.name}`,
      `description: "${description}"`,
      `model: ${frontmatterModel}`,
      "---",
      "",
      body.trimStart(),
    ].join("\n");
  }

  const mappedModel = userOverride || fallbackModel;

  if (platform === "copilot") {
    return [
      "---",
      `name: ${meta.name}`,
      `description: "${description}"`,
      "---",
      "",
      `> Recommended model tier: \`${tier}\` (${mappedModel})`,
      "",
      body.trimStart(),
    ].join("\n");
  }

  if (platform === "claude-code") {
    return [
      "---",
      `name: ${meta.name}`,
      `description: "${description}"`,
      `model: ${mappedModel}`,
      "---",
      "",
      body.trimStart(),
    ].join("\n");
  }

  return agentMarkdown;
}

function buildAntigravity() {
  const out = path.join(DIST_DIR, "antigravity");
  fs.rmSync(out, { recursive: true, force: true });
  ensureDir(out);

  const adapterDir = path.join(ADAPTERS_DIR, "antigravity");
  const modelMap = readJson(path.join(adapterDir, "model-map.json"));
  const userCfg = readUserConfig();

  fs.copyFileSync(path.join(adapterDir, "plugin.json"), path.join(out, "plugin.json"));
  if (fs.existsSync(path.join(ROOT, "README.md"))) {
    fs.copyFileSync(path.join(ROOT, "README.md"), path.join(out, "README.md"));
  }

  ensureDir(path.join(out, "rules"));
  fs.copyFileSync(path.join(CORE_DIR, "AGENTS.md"), path.join(out, "rules", "AGENTS.md"));

  copyDirRecursive(path.join(CORE_DIR, "skills"), path.join(out, "skills"));
  const agyReviewerOverride =
    resolveReviewerOverride(userCfg, "antigravity") ||
    sanitizeModelName(modelMap.agent_overrides?.reviewer);
  if (agyReviewerOverride && !ANTIGRAVITY_FRONTMATTER_MODELS.has(agyReviewerOverride)) {
    const hasExplicitEffort = /\((?:low|medium|high|xhigh|extra)\)\s*$/i.test(agyReviewerOverride);
    const overrideInstruction = hasExplicitEffort
      ? `- When invoking the \`reviewer\` subagent, explicitly pass \`Model: "${agyReviewerOverride}"\` (configured via \`~/.ai-sdd-flow.json\` or \`adapters/antigravity/model-map.json\`).`
      : `- When invoking the \`reviewer\` subagent, use \`"${agyReviewerOverride}"\` matching the orchestrator's current effort level (e.g., \`"${agyReviewerOverride} (Low)"\`, \`"${agyReviewerOverride} (Medium)"\`, or \`"${agyReviewerOverride} (High)"\`; if the orchestrator is on \`XHigh\`/\`Extra\` and the target model does not support it, fall back to \`High\`) — configured via \`~/.ai-sdd-flow.json\` or \`adapters/antigravity/model-map.json\`.`;
    fs.writeFileSync(
      path.join(out, "rules", "reviewer-override.md"),
      [
        "# Local Reviewer Model Override",
        "",
        overrideInstruction,
        "",
      ].join("\n"),
      "utf8"
    );
  }
  if (fs.existsSync(path.join(CORE_DIR, "references"))) {
    copyDirRecursive(path.join(CORE_DIR, "references"), path.join(out, "references"));
  }
  copyDirRecursive(
    path.join(CORE_DIR, "templates"),
    path.join(out, "skills", "sdd-init", "references", "templates")
  );
  copyDirRecursive(path.join(CORE_DIR, "templates"), path.join(out, "templates"));

  const agentsOut = path.join(out, "agents");
  ensureDir(agentsOut);
  for (const file of fs.readdirSync(path.join(CORE_DIR, "agents"))) {
    if (!file.endsWith(".md")) continue;
    const raw = fs.readFileSync(path.join(CORE_DIR, "agents", file), "utf8");
    const compiled = renderAgentForPlatform(raw, "antigravity", modelMap, userCfg);
    fs.writeFileSync(path.join(agentsOut, file), compiled, "utf8");
  }

  return out;
}

function buildCopilot() {
  const out = path.join(DIST_DIR, "copilot");
  fs.rmSync(out, { recursive: true, force: true });
  const ghDir = path.join(out, ".github");
  ensureDir(ghDir);

  const adapterDir = path.join(ADAPTERS_DIR, "copilot");
  const modelMap = readJson(path.join(adapterDir, "model-map.json"));
  const userCfg = readUserConfig();
  const header = fs.readFileSync(path.join(adapterDir, "header.md"), "utf8");
  const coreRules = fs.readFileSync(path.join(CORE_DIR, "AGENTS.md"), "utf8");

  fs.writeFileSync(path.join(ghDir, "copilot-instructions.md"), header + coreRules, "utf8");

  copyDirRecursive(path.join(CORE_DIR, "skills"), path.join(ghDir, "skills"));
  if (fs.existsSync(path.join(CORE_DIR, "references"))) {
    copyDirRecursive(path.join(CORE_DIR, "references"), path.join(ghDir, "references"));
  }
  copyDirRecursive(
    path.join(CORE_DIR, "templates"),
    path.join(ghDir, "skills", "sdd-init", "references", "templates")
  );

  const agentsOut = path.join(ghDir, "agents");
  ensureDir(agentsOut);
  for (const file of fs.readdirSync(path.join(CORE_DIR, "agents"))) {
    if (!file.endsWith(".md")) continue;
    const raw = fs.readFileSync(path.join(CORE_DIR, "agents", file), "utf8");
    const compiled = renderAgentForPlatform(raw, "copilot", modelMap, userCfg);
    const targetName = file.replace(/\.md$/, ".agent.md");
    fs.writeFileSync(path.join(agentsOut, targetName), compiled, "utf8");
  }

  return out;
}

function buildClaudeCode() {
  const out = path.join(DIST_DIR, "claude-code");
  fs.rmSync(out, { recursive: true, force: true });
  ensureDir(path.join(out, ".claude-plugin"));
  ensureDir(path.join(out, ".claude"));

  const adapterDir = path.join(ADAPTERS_DIR, "claude-code");
  const modelMap = readJson(path.join(adapterDir, "model-map.json"));
  const userCfg = readUserConfig();

  fs.copyFileSync(
    path.join(adapterDir, "plugin.json"),
    path.join(out, ".claude-plugin", "plugin.json")
  );
  fs.copyFileSync(
    path.join(adapterDir, "CLAUDE.md.tmpl"),
    path.join(out, "CLAUDE.md")
  );
  fs.copyFileSync(path.join(CORE_DIR, "AGENTS.md"), path.join(out, ".claude", "AGENTS.md"));

  copyDirRecursive(path.join(CORE_DIR, "skills"), path.join(out, ".claude", "skills"));
  if (fs.existsSync(path.join(CORE_DIR, "references"))) {
    copyDirRecursive(path.join(CORE_DIR, "references"), path.join(out, ".claude", "references"));
  }
  copyDirRecursive(
    path.join(CORE_DIR, "templates"),
    path.join(out, ".claude", "skills", "sdd-init", "references", "templates")
  );

  const agentsOut = path.join(out, ".claude", "agents");
  ensureDir(agentsOut);
  for (const file of fs.readdirSync(path.join(CORE_DIR, "agents"))) {
    if (!file.endsWith(".md")) continue;
    const raw = fs.readFileSync(path.join(CORE_DIR, "agents", file), "utf8");
    const compiled = renderAgentForPlatform(raw, "claude-code", modelMap, userCfg);
    fs.writeFileSync(path.join(agentsOut, file), compiled, "utf8");
  }

  return out;
}

function resolveGitBin() {
  if (checkCmd("git --version")) return "git";
  if (process.platform === "win32") {
    const winGit = "C:\\Program Files\\Git\\cmd\\git.exe";
    if (fs.existsSync(winGit)) return winGit;
  }
  return null;
}

function checkCmd(cmd) {
  try {
    return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch {
    return null;
  }
}

function runDoctor() {
  console.log("=== ai-sdd-flow doctor ===\n");
  let issues = 0;

  const nodeMajor = Number(process.versions.node.split(".")[0]);
  if (nodeMajor >= 18) {
    console.log(`[OK] Node.js v${process.versions.node}`);
  } else {
    console.log(`[ERROR] Node.js >= 18 required (found v${process.versions.node})`);
    issues++;
  }

  const gitBin = resolveGitBin();
  const gitVer = gitBin
    ? execFileSync(gitBin, ["--version"], { encoding: "utf8" }).trim()
    : null;
  if (gitVer) {
    console.log(`[OK] ${gitVer}`);
  } else {
    console.log("[ERROR] Git not found on PATH");
    issues++;
  }

  const agentsPath = path.join(CORE_DIR, "AGENTS.md");
  if (fs.existsSync(agentsPath)) {
    const lines = fs.readFileSync(agentsPath, "utf8").split(/\r?\n/).length;
    const status = lines <= 120 ? "OK" : "WARN";
    console.log(`[${status}] core/AGENTS.md (${lines} lines; budget <= 120 lines)`);
  } else {
    console.log("[ERROR] core/AGENTS.md missing");
    issues++;
  }

  const skillsDir = path.join(CORE_DIR, "skills");
  const skillNames = fs.readdirSync(skillsDir).filter((d) =>
    fs.statSync(path.join(skillsDir, d)).isDirectory()
  );
  let validSkills = 0;
  for (const s of skillNames) {
    const mdPath = path.join(skillsDir, s, "SKILL.md");
    if (!fs.existsSync(mdPath)) {
      console.log(`[ERROR] Missing SKILL.md in core/skills/${s}`);
      issues++;
      continue;
    }
    const { meta } = parseFrontmatter(fs.readFileSync(mdPath, "utf8"));
    if (!meta.name || !meta.description) {
      console.log(`[ERROR] Invalid frontmatter in core/skills/${s}/SKILL.md`);
      issues++;
    } else {
      validSkills++;
    }
  }
  console.log(`[OK] Skills validated: ${validSkills}/${skillNames.length}`);

  const agentsDir = path.join(CORE_DIR, "agents");
  const agentFiles = fs.readdirSync(agentsDir).filter((f) => f.endsWith(".md"));
  let validAgents = 0;
  for (const f of agentFiles) {
    const { meta } = parseFrontmatter(fs.readFileSync(path.join(agentsDir, f), "utf8"));
    if (!meta.name || !meta.description || !meta.model_tier) {
      console.log(`[ERROR] Invalid frontmatter in core/agents/${f}`);
      issues++;
    } else {
      validAgents++;
    }
  }
  console.log(`[OK] Agents validated: ${validAgents}/${agentFiles.length}`);

  const engStdPath = path.join(CORE_DIR, "references", "engineering-standards.md");
  if (fs.existsSync(engStdPath)) {
    const stdLines = fs.readFileSync(engStdPath, "utf8").split(/\r?\n/).length;
    const status = stdLines <= 100 ? "OK" : "WARN";
    console.log(`[${status}] core/references/engineering-standards.md (${stdLines} lines; budget <= 100 lines)`);
  } else {
    console.log("[ERROR] core/references/engineering-standards.md missing");
    issues++;
  }

  const agyGlobalPluginDir = path.join(os.homedir(), ".gemini", "config", "plugins", "ai-sdd-flow");
  console.log(
    `[INFO] Antigravity global plugin path: ${agyGlobalPluginDir} (${
      fs.existsSync(agyGlobalPluginDir) ? "installed" : "not installed yet"
    })`
  );

  const userCfg = readUserConfig();
  const revSummary =
    userCfg.reviewerModels && Object.keys(userCfg.reviewerModels).length > 0
      ? JSON.stringify(userCfg.reviewerModels)
      : userCfg.reviewerModel || "(default)";
  console.log(
    `[INFO] User config (${USER_CONFIG_PATH}): archiveRepo=${userCfg.archiveRepo || "(not set)"}, reviewerModels=${revSummary}`
  );

  console.log(`\nDoctor finished with ${issues} error(s).`);
  process.exit(issues > 0 ? 1 : 0);
}

function runBuild() {
  const agy = buildAntigravity();
  const copilot = buildCopilot();
  const claude = buildClaudeCode();
  console.log("[OK] Built adapters:");
  console.log(`  - Antigravity: ${agy}`);
  console.log(`  - Copilot:     ${copilot}`);
  console.log(`  - Claude Code: ${claude}`);
}

function runInstall(platform, flags) {
  if (!platform) {
    console.error("Usage: node scripts/install.mjs install <antigravity|copilot|claude> [--global | --target <dir>]");
    process.exit(1);
  }

  if (platform === "antigravity") {
    const built = buildAntigravity();
    let dest;
    if (flags.target) {
      dest = path.resolve(String(flags.target), ".agents", "plugins", "ai-sdd-flow");
    } else {
      dest = path.join(os.homedir(), ".gemini", "config", "plugins", "ai-sdd-flow");
    }
    fs.rmSync(dest, { recursive: true, force: true });
    copyDirRecursive(built, dest);
    writeUserConfig({ kitRoot: ROOT });
    console.log(`[OK] Installed Antigravity plugin to: ${dest}`);
    console.log("     The plugin loads automatically in Antigravity on the next turn.");
    return;
  }

  if (platform === "copilot") {
    if (!flags.target) {
      console.error("Copilot adapter requires --target <project-dir>");
      process.exit(1);
    }
    const built = buildCopilot();
    const targetDir = path.resolve(String(flags.target));
    copyDirRecursive(path.join(built, ".github"), path.join(targetDir, ".github"));
    writeUserConfig({ kitRoot: ROOT });
    console.log(`[OK] Installed GitHub Copilot adapter into: ${path.join(targetDir, ".github")}`);
    return;
  }

  if (platform === "claude" || platform === "claude-code") {
    if (!flags.target) {
      console.error("Claude Code adapter requires --target <project-dir>");
      process.exit(1);
    }
    const built = buildClaudeCode();
    const targetDir = path.resolve(String(flags.target));
    copyDirRecursive(path.join(built, ".claude-plugin"), path.join(targetDir, ".claude-plugin"));
    copyDirRecursive(path.join(built, ".claude"), path.join(targetDir, ".claude"));
    const claudeMdDest = path.join(targetDir, "CLAUDE.md");
    if (!fs.existsSync(claudeMdDest)) {
      fs.copyFileSync(path.join(built, "CLAUDE.md"), claudeMdDest);
      console.log(`[OK] Created CLAUDE.md in: ${targetDir}`);
    } else {
      console.log(`[INFO] Preserved existing CLAUDE.md in: ${targetDir}`);
    }
    writeUserConfig({ kitRoot: ROOT });
    console.log(`[OK] Installed minimal Claude Code adapter into: ${targetDir}`);
    return;
  }

  console.error(`Unknown platform "${platform}". Supported: antigravity, copilot, claude`);
  process.exit(1);
}

function runConfig(flags) {
  if (flags["reviewer-model"] !== undefined && flags["clear-reviewer-model"]) {
    console.error("[ERROR] --reviewer-model and --clear-reviewer-model are mutually exclusive.");
    process.exit(1);
  }

  const platform = normalizePlatform(flags.platform);
  if (!platform) {
    console.error(
      `[ERROR] Invalid --platform "${flags.platform}". Supported: antigravity, copilot, claude-code`
    );
    process.exit(1);
  }

  let existing;
  try {
    existing = readUserConfig({ strict: true });
  } catch (err) {
    console.error(`[ERROR] ${err.message}`);
    process.exit(1);
  }

  const updates = { kitRoot: ROOT };
  const removeKeys = [];
  let reviewerChanged = false;

  if (flags["archive-repo"] !== undefined) {
    if (typeof flags["archive-repo"] !== "string" || !flags["archive-repo"].trim()) {
      console.error("[ERROR] --archive-repo requires a valid directory path.");
      process.exit(1);
    }
    updates.archiveRepo = path.resolve(flags["archive-repo"].trim());
  }

  if (flags["reviewer-model"] !== undefined) {
    const cleanModel = sanitizeModelName(flags["reviewer-model"]);
    if (!cleanModel) {
      console.error(
        "[ERROR] --reviewer-model requires a non-empty single-line model name without control characters."
      );
      process.exit(1);
    }
    const nextMap = {
      ...(existing.reviewerModels && typeof existing.reviewerModels === "object" && !Array.isArray(existing.reviewerModels)
        ? existing.reviewerModels
        : {}),
      [platform]: cleanModel,
    };
    updates.reviewerModels = nextMap;
    reviewerChanged = true;
  }

  if (flags["clear-reviewer-model"]) {
    const nextMap = {
      ...(existing.reviewerModels && typeof existing.reviewerModels === "object" && !Array.isArray(existing.reviewerModels)
        ? existing.reviewerModels
        : {}),
    };
    delete nextMap[platform];
    if (Object.keys(nextMap).length > 0) {
      updates.reviewerModels = nextMap;
    } else {
      removeKeys.push("reviewerModels");
    }
    removeKeys.push("reviewerModel");
    reviewerChanged = true;
  }

  const saved = writeUserConfig(updates, removeKeys);
  console.log(`[OK] Saved user config to ${USER_CONFIG_PATH}:`);
  console.log(JSON.stringify(saved, null, 2));
  if (reviewerChanged) {
    console.log(
      `[INFO] Re-run 'node scripts/install.mjs build' or 'node scripts/install.mjs install ${platform} ...' to apply the updated reviewer model.`
    );
  }
}

function runArchive(flags) {
  const userCfg = readUserConfig();
  const workDir = flags.work ? path.resolve(String(flags.work)) : null;
  const archiveRepo = flags["archive-repo"]
    ? path.resolve(String(flags["archive-repo"]))
    : userCfg.archiveRepo;

  if (!workDir || !fs.existsSync(workDir)) {
    console.error("Valid --work <path-to-work-dir> is required.");
    process.exit(1);
  }
  if (!archiveRepo) {
    console.error("Provide --archive-repo <path> or run: node scripts/install.mjs config --archive-repo <path>");
    process.exit(1);
  }

  const workId = path.basename(workDir);
  const projectName = flags.project
    ? String(flags.project)
    : path.basename(path.resolve(workDir, "..", ".."));
  const dest = path.join(archiveRepo, projectName, workId);

  copyDirRecursive(workDir, dest);
  console.log(`[OK] Archived work "${workId}" to: ${dest}`);
}

function maskSecret(raw) {
  const clean = String(raw || "").trim();
  if (clean.length <= 8) return "******";
  if (clean.length <= 14) return `${clean.slice(0, 2)}****`;
  return `${clean.slice(0, 4)}****`;
}

function isLikelyPlaceholder(raw) {
  const val = String(raw || "").trim();
  if (!val) return true;
  if ((val.startsWith("<") && val.endsWith(">")) || val.includes("${") || val.includes("{{")) {
    return true;
  }
  if (/^\$[A-Za-z_][A-Za-z0-9_]*$/.test(val)) return true;
  if (
    /^(?:true|false|none|null|undefined|example|sample|dummy|placeholder|changeme|replace[_-]?me|todo|pending|redacted|masked|\*+|x{4,}|\.+)$/i.test(
      val
    )
  ) {
    return true;
  }
  if (/^(?:your|my|example|sample|dummy|placeholder|test|fake|mock)[_-]/i.test(val)) {
    return true;
  }
  return false;
}

function isSensitiveKeyName(key) {
  const k = String(key || "").trim();
  if (!k) return false;
  if (
    /(?:^|[._-])(?:password|passwd|pwd|secret|api[_-]?key|private[_-]?key|(?:(?:api|access|auth|bearer|bot|client|oauth|private|refresh|secret)[_-]?)?token)$/i.test(
      k
    )
  ) {
    return true;
  }
  if (/[a-z0-9](?:Password|Passwd|Pwd|Secret|ApiKey|PrivateKey|Token)$/.test(k)) {
    return true;
  }
  return false;
}

function isUnquotedCodeOrPathValue(val) {
  if (val.includes("(") || val.includes(")") || val.includes("[") || val.includes("]")) return true;
  if (/^(?:process\.env|os\.environ|env\.|flags\.|meta\.|this\.|self\.)/.test(val)) return true;
  if (/^https?:\/\/[^@\s]+$/i.test(val)) return true;
  if (/^(?:\.{1,2}\/|\/|[A-Za-z]:\\)/.test(val)) return true;
  return false;
}

function collectCandidateCommitFiles(gitBin, repoRoot, relSubdir) {
  const out = execFileSync(gitBin, ["status", "--porcelain", "-z", "-uall"], {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const tokens = out.split("\0").filter((t) => t.length > 0);
  const entries = new Map();
  for (let i = 0; i < tokens.length; i++) {
    const entry = tokens[i];
    const status = entry.slice(0, 2);
    const relPath = entry.slice(3);
    if (status[0] === "R" || status[0] === "C") {
      i++; // skip original path entry in porcelain -z
    }
    if (!relPath) continue;
    const normPath = relPath.replace(/\\/g, "/");
    if (relSubdir && normPath !== relSubdir && !normPath.startsWith(`${relSubdir}/`)) {
      continue;
    }

    const indexStatus = status[0];
    const worktreeStatus = status[1];
    const hasStagedBlob = ["A", "M", "R", "C"].includes(indexStatus);
    const hasWorktreeFile =
      worktreeStatus !== "D" && indexStatus !== "D"
        ? true
        : fs.existsSync(path.join(repoRoot, relPath));

    if (!hasStagedBlob && !hasWorktreeFile) continue;

    entries.set(normPath, {
      relPath,
      normPath,
      hasStagedBlob,
      hasWorktreeFile,
    });
  }
  return Array.from(entries.values());
}

function scanBufferLinesForSecrets(buf, normPath, sourceTag = "") {
  const findings = [];
  const sampleLen = Math.min(buf.length, 8192);
  for (let i = 0; i < sampleLen; i++) {
    if (buf[i] === 0) return findings; // skip binary files
  }

  const suffix = sourceTag ? ` (${sourceTag})` : "";
  const lines = buf.toString("utf8").split(/\r?\n/);
  const privateKeyRe = /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY(?: BLOCK)?-----/;
  const tokenRe =
    /\b(gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9\-_]{20,}|sk-(?:proj-|ant-)?[A-Za-z0-9\-_]{20,}|AIza[0-9A-Za-z\-_]{35}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9\-]{10,}|(?:sk|rk)_live_[0-9a-zA-Z]{16,})\b/g;
  const uriRe =
    /\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp|https?):\/\/([^:\s/"'`]+):([^@\s/"'`]+)@/gi;
  const quotedAssignRe =
    /["'`]?([A-Za-z_][A-Za-z0-9_.-]*)["'`]?\s*[:=]\s*["'`]([^"'`\r\n]{6,})["'`]/g;
  const unquotedAssignRe =
    /^\s*(?:export\s+|-\s+)?([A-Za-z_][A-Za-z0-9_.-]*)\s*[:=]\s*([^\s#"'\`;,(){}\[\]\r\n]{6,})\s*(?:#.*)?$/;

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const lineNo = idx + 1;

    if (privateKeyRe.test(line)) {
      findings.push({
        file: normPath,
        line: lineNo,
        rule: "private-key-block",
        preview: `-----BEGIN *** PRIVATE KEY-----${suffix}`,
      });
    }

    for (const tokenMatch of line.matchAll(tokenRe)) {
      if (!isLikelyPlaceholder(tokenMatch[1])) {
        findings.push({
          file: normPath,
          line: lineNo,
          rule: "api-token",
          preview: `${maskSecret(tokenMatch[1])}${suffix}`,
        });
      }
    }

    for (const uriMatch of line.matchAll(uriRe)) {
      if (!isLikelyPlaceholder(uriMatch[3])) {
        findings.push({
          file: normPath,
          line: lineNo,
          rule: "credential-uri",
          preview: `${uriMatch[1]}://${uriMatch[2]}:${maskSecret(uriMatch[3])}@...${suffix}`,
        });
      }
    }

    let matchedQuotedOnLine = false;
    for (const assignMatch of line.matchAll(quotedAssignRe)) {
      const key = assignMatch[1];
      const val = assignMatch[2];
      if (isSensitiveKeyName(key) && !isLikelyPlaceholder(val)) {
        matchedQuotedOnLine = true;
        findings.push({
          file: normPath,
          line: lineNo,
          rule: "hardcoded-secret",
          preview: `${key} = "${maskSecret(val)}"${suffix}`,
        });
      }
    }

    if (!matchedQuotedOnLine) {
      const unquotedMatch = line.match(unquotedAssignRe);
      if (unquotedMatch) {
        const key = unquotedMatch[1];
        const val = unquotedMatch[2];
        if (
          isSensitiveKeyName(key) &&
          !isLikelyPlaceholder(val) &&
          !isUnquotedCodeOrPathValue(val)
        ) {
          findings.push({
            file: normPath,
            line: lineNo,
            rule: "hardcoded-secret",
            preview: `${key} = ${maskSecret(val)}${suffix}`,
          });
        }
      }
    }
  }

  return findings;
}

function scanCandidateEntryForSecrets(gitBin, repoRoot, entry) {
  const findings = [];
  const { relPath, normPath, hasStagedBlob, hasWorktreeFile } = entry;
  const base = path.basename(normPath);
  const baseLower = base.toLowerCase();

  if (/(?:^|\/)\.ai-works(?:\/|$)/.test(normPath)) {
    findings.push({
      file: normPath,
      line: 1,
      rule: "forbidden-file:ai-works",
      preview: "Non-versioned .ai-works/ file pending commit",
    });
    return findings;
  }

  const allowedEnvExamples = new Set([
    ".env.example",
    ".env.sample",
    ".env.template",
    ".env.test.example",
  ]);
  const isDotEnvFile =
    baseLower === ".env" ||
    baseLower === ".envrc" ||
    (baseLower.startsWith(".env.") && !allowedEnvExamples.has(baseLower)) ||
    (baseLower.endsWith(".env") && !allowedEnvExamples.has(baseLower));
  if (isDotEnvFile) {
    findings.push({
      file: normPath,
      line: 1,
      rule: "forbidden-file:dotenv",
      preview: `Sensitive environment file (${base}) pending commit`,
    });
  }

  if (
    /\.(?:pem|key|p12|pfx|jks|keystore)$/i.test(base) ||
    /^id_(?:rsa|dsa|ecdsa|ed25519)$/i.test(base)
  ) {
    findings.push({
      file: normPath,
      line: 1,
      rule: "forbidden-file:keyfile",
      preview: `Private key / certificate store (${base}) pending commit`,
    });
  }

  const maxBytes = 2 * 1024 * 1024;
  let worktreeBuf = null;

  if (hasWorktreeFile) {
    const fullPath = path.join(repoRoot, relPath);
    try {
      const stat = fs.lstatSync(fullPath);
      if (stat.isSymbolicLink()) {
        return findings;
      }
      if (stat.isFile()) {
        if (stat.size > maxBytes) {
          console.warn(`[WARN] Skipping large working-tree file (>2MB): ${normPath}`);
        } else {
          worktreeBuf = fs.readFileSync(fullPath);
          findings.push(...scanBufferLinesForSecrets(worktreeBuf, normPath));
        }
      }
    } catch {
      // Ignore vanished file
    }
  }

  if (hasStagedBlob) {
    try {
      const stagedBuf = execFileSync(gitBin, ["show", `:${normPath}`], {
        cwd: repoRoot,
        maxBuffer: maxBytes + 1024,
        stdio: ["ignore", "pipe", "pipe"],
      });
      if (!worktreeBuf || !stagedBuf.equals(worktreeBuf)) {
        findings.push(...scanBufferLinesForSecrets(stagedBuf, normPath, "staged"));
      }
    } catch {
      // Ignore oversized or non-blob index entry
    }
  }

  return findings;
}

function runScanSecrets(flags) {
  if (flags.target === true) {
    console.error("[ERROR] --target requires a directory path.");
    process.exit(1);
  }
  const targetDir = flags.target ? path.resolve(String(flags.target)) : process.cwd();
  if (!fs.existsSync(targetDir)) {
    console.error(`[ERROR] Target directory does not exist: ${targetDir}`);
    process.exit(1);
  }
  const gitBin = resolveGitBin();
  if (!gitBin) {
    console.error("[ERROR] Git binary not found on PATH.");
    process.exit(1);
  }

  let repoRoot;
  let candidateEntries;
  try {
    repoRoot = path.resolve(
      execFileSync(gitBin, ["rev-parse", "--show-toplevel"], {
        cwd: targetDir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }).trim()
    );
    const rel = path.relative(repoRoot, targetDir).replace(/\\/g, "/");
    const relSubdir = rel && rel !== "." && !rel.startsWith("..") ? rel : "";
    candidateEntries = collectCandidateCommitFiles(gitBin, repoRoot, relSubdir);
  } catch (err) {
    console.error(`[ERROR] Failed to inspect Git working tree at ${targetDir}: ${err.message}`);
    process.exit(1);
  }

  const findings = [];
  for (const entry of candidateEntries) {
    findings.push(...scanCandidateEntryForSecrets(gitBin, repoRoot, entry));
  }

  if (findings.length === 0) {
    console.log(
      `[OK] Secret scan passed: ${candidateEntries.length} candidate file(s) checked, 0 potential secrets found.`
    );
    process.exit(0);
  }

  console.log(
    `[ALERT] Potential secret(s) detected in ${findings.length} location(s) pending commit:`
  );
  for (const f of findings) {
    console.log(`  - ${f.file}:${f.line} [${f.rule}] ${f.preview}`);
  }
  console.log(
    "\nDecision required: inform the user and ask how to proceed (move to env var, add to .gitignore, or confirm false positive)."
  );
  process.exit(1);
}

const { positional, flags } = parseArgs(process.argv.slice(2));
const [command, sub] = positional;

switch (command) {
  case "doctor":
    runDoctor();
    break;
  case "build":
    runBuild();
    break;
  case "install":
    runInstall(sub, flags);
    break;
  case "config":
    runConfig(flags);
    break;
  case "archive":
    runArchive(flags);
    break;
  case "scan-secrets":
    runScanSecrets(flags);
    break;
  default:
    console.log(`ai-sdd-flow CLI

Usage:
  node scripts/install.mjs doctor
  node scripts/install.mjs build
  node scripts/install.mjs install antigravity [--global | --target <project-dir>]
  node scripts/install.mjs install copilot --target <project-dir>
  node scripts/install.mjs install claude --target <project-dir>
  node scripts/install.mjs config [--archive-repo <path>] [--reviewer-model <model> | --clear-reviewer-model] [--platform <antigravity|copilot|claude-code>]
  node scripts/install.mjs archive --work <work-dir> [--archive-repo <path>] [--project <name>]
  node scripts/install.mjs scan-secrets [--target <project-dir>]
`);
    break;
}
