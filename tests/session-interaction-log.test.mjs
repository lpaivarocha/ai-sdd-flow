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

function buildChildEnv() {
  const env = { ...process.env };
  if (process.platform === "win32") {
    const winGitDir = "C:\\Program Files\\Git\\cmd";
    const pathKey = Object.keys(env).find((k) => k.toLowerCase() === "path") || "Path";
    if (fs.existsSync(winGitDir) && !(env[pathKey] || "").includes(winGitDir)) {
      env[pathKey] = `${winGitDir};${env[pathKey] || ""}`;
    }
  }
  return env;
}

function resolveGitBin() {
  if (process.platform === "win32") {
    const winGit = "C:\\Program Files\\Git\\cmd\\git.exe";
    if (fs.existsSync(winGit)) return winGit;
  }
  return "git";
}

function readLines(relPath) {
  const content = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  return { content, lines: content.split(/\r?\n/) };
}

describe("ai-sdlc-kit — Session Interaction Log & Pre-Commit Secret Scan", () => {
  it("AC-01: core/templates/session.md keeps operational header < 55 lines and appends Interaction Log", () => {
    const { content, lines } = readLines("core/templates/session.md");

    const resumeIdx = lines.findIndex((l) => l.startsWith("## Resume Pointer"));
    const historyIdx = lines.findIndex((l) => l.startsWith("## Session History"));
    const effortIdx = lines.findIndex((l) => l.startsWith("## Effort & Token Summary"));
    const logIdx = lines.findIndex((l) => l.startsWith("## Interaction Log"));

    assert.ok(resumeIdx > 0, "Missing ## Resume Pointer");
    assert.ok(historyIdx > resumeIdx, "## Session History must follow ## Resume Pointer");
    assert.ok(effortIdx > historyIdx, "## Effort & Token Summary must follow ## Session History");
    assert.ok(logIdx > effortIdx, "Missing ## Interaction Log after operational sections");

    const logLineNumber = logIdx + 1;
    assert.ok(
      logLineNumber <= 55,
      `Expected ## Interaction Log to start at or before line 55, found line ${logLineNumber}`
    );

    const logSection = lines.slice(logIdx).join("\n");
    assert.match(logSection, /1[–-]55/, "Interaction Log should note partial header read (1-55)");
    assert.match(logSection, /User Prompt \(Verbatim\)/);
    assert.match(logSection, /AI Questions \(Objective\)/);
    assert.match(logSection, /User Answer \(Verbatim\)/);
    assert.match(content, /^---$/m, "Expected horizontal separator --- before Interaction Log");
  });

  it("AC-02: sdlc-session enforces partial header read (1-55) on resume and stays <= 100 lines", () => {
    const { content, lines } = readLines("core/skills/sdlc-session/SKILL.md");
    assert.ok(lines.length <= 100, `sdlc-session/SKILL.md has ${lines.length} lines (budget <= 100)`);
    assert.match(content, /^name:\s*sdlc-session$/m);
    assert.match(content, /Interaction Log/);

    const resumeMatch = content.match(/### Modo 2: `resume`[\s\S]*?(?=### Modo 3:|$)/);
    assert.ok(resumeMatch, "Missing Modo 2: resume section");
    assert.match(resumeMatch[0], /1[–-]55/, "Modo 2: resume must specify reading lines 1-55");
    assert.match(resumeMatch[0], /Interaction Log/, "Modo 2: resume must explain on-demand Interaction Log read");
  });

  it("AC-03: sdlc-spec, sdlc-plan, and sdlc-implement log interactions and stay <= 100 lines", () => {
    const specs = [
      {
        rel: "core/skills/sdlc-spec/SKILL.md",
        name: "sdlc-spec",
        pattern: /Interaction Log[\s\S]*verbatim|verbatim[\s\S]*Interaction Log/i,
      },
      {
        rel: "core/skills/sdlc-plan/SKILL.md",
        name: "sdlc-plan",
        pattern: /Interaction Log/,
      },
      {
        rel: "core/skills/sdlc-implement/SKILL.md",
        name: "sdlc-implement",
        pattern: /Interaction Log/,
      },
    ];

    for (const item of specs) {
      const { content, lines } = readLines(item.rel);
      assert.ok(lines.length <= 100, `${item.rel} has ${lines.length} lines (budget <= 100)`);
      assert.match(content, new RegExp(`^name:\\s*${item.name}$`, "m"));
      assert.match(content, item.pattern, `${item.rel} must instruct updating Interaction Log`);
    }
  });

  it("AC-04: install.mjs scan-secrets passes on clean/placeholder repo and flags/masks real secrets", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ai-sdlc-secret-scan-"));
    const env = buildChildEnv();
    const gitBin = resolveGitBin();

    try {
      execFileSync(gitBin, ["init", "-b", "main"], { cwd: tmpDir, env, stdio: "ignore" });
      execFileSync(gitBin, ["config", "user.name", "Test User"], { cwd: tmpDir, env, stdio: "ignore" });
      execFileSync(gitBin, ["config", "user.email", "test@example.com"], { cwd: tmpDir, env, stdio: "ignore" });

      // 1. Clean files + safe placeholders
      fs.writeFileSync(
        path.join(tmpDir, ".env.example"),
        [
          "API_KEY=<your-api-key>",
          "DB_PASSWORD=${DB_PASSWORD}",
          'AUTH_TOKEN="YOUR_TOKEN_HERE"',
          'SECRET="changeme"',
        ].join("\n"),
        "utf8"
      );
      fs.writeFileSync(
        path.join(tmpDir, "index.js"),
        'export function add(a, b) { return a + b; }\n',
        "utf8"
      );

      const cleanRun = spawnSync(
        process.execPath,
        [INSTALL_CLI, "scan-secrets", "--target", tmpDir],
        { env, encoding: "utf8" }
      );
      assert.equal(
        cleanRun.status,
        0,
        `Expected exit 0 on clean repo, got ${cleanRun.status}: ${cleanRun.stdout}\n${cleanRun.stderr}`
      );
      assert.match(cleanRun.stdout, /\[OK\]/);

      // 2. Introduce simulated secrets across untracked, staged-only (MM), .env.example, minified JSON, and subdirs
      const rawGithubToken = "ghp" + "_A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8";
      const rawPassword = "Sup" + "erSecretVault99!";
      const rawUriSecret = "Prd" + "DbPass2026";
      const rawUnquotedEnvPass = "Unq" + "uotedEnvSecret77!";
      const rawApiToken = "tru" + "eTokenSecret88!";
      const rawMinifiedPass = "Min" + "ifiedProdPass55!";
      const rawStagedSecret = "Stg" + "dOnlySecret44!";
      const privateKeyHeader = "-----BEGIN " + "RSA PRIVATE KEY-----";

      fs.writeFileSync(path.join(tmpDir, ".env"), "PORT=3000\n", "utf8");
      // Real unquoted secret pasted inside .env.example
      fs.appendFileSync(path.join(tmpDir, ".env.example"), `\nDB_PASSWORD=${rawUnquotedEnvPass}\n`, "utf8");
      fs.writeFileSync(
        path.join(tmpDir, "config.js"),
        [
          `const token = "${rawGithubToken}";`,
          `const dbPassword = "${rawPassword}";`,
          `const API_TOKEN = "${rawApiToken}";`,
          `const cfg = {"dev":{"password":"changeme"},"prod":{"password":"${rawMinifiedPass}"}};`,
        ].join("\n") + "\n",
        "utf8"
      );
      fs.writeFileSync(
        path.join(tmpDir, "db.js"),
        `const uri = "postgres://admin:${rawUriSecret}@db.internal:5432/app";\n`,
        "utf8"
      );
      fs.writeFileSync(path.join(tmpDir, "cert.txt"), `${privateKeyHeader}\nabc\n`, "utf8");

      // Staged secret subsequently removed from working tree (MM state)
      fs.mkdirSync(path.join(tmpDir, "packages", "sub"), { recursive: true });
      const subFile = path.join(tmpDir, "packages", "sub", "staged.js");
      fs.writeFileSync(subFile, `export const jwt_secret = "${rawStagedSecret}";\n`, "utf8");
      execFileSync(gitBin, ["add", "config.js", "packages/sub/staged.js"], { cwd: tmpDir, env, stdio: "ignore" });
      // Overwrite working tree copy of staged.js with clean content so secret exists ONLY in git index
      fs.writeFileSync(subFile, "export const clean = 1;\n", "utf8");

      const dirtyRun = spawnSync(
        process.execPath,
        [INSTALL_CLI, "scan-secrets", "--target", tmpDir],
        { env, encoding: "utf8" }
      );
      const combinedOutput = `${dirtyRun.stdout}\n${dirtyRun.stderr}`;

      assert.equal(dirtyRun.status, 1, `Expected exit 1 when secrets exist, got ${dirtyRun.status}`);
      assert.match(combinedOutput, /\.env:1/, "Must flag forbidden .env file");
      assert.match(combinedOutput, /\.env\.example:5/, "Must flag unquoted secret inside .env.example");
      assert.match(combinedOutput, /config\.js:1/, "Must report file:line for GitHub token");
      assert.match(combinedOutput, /config\.js:2/, "Must report file:line for camelCase dbPassword");
      assert.match(combinedOutput, /config\.js:3/, "Must report file:line for API_TOKEN starting with 'true...'");
      assert.match(combinedOutput, /config\.js:4/, "Must report file:line for second match after placeholder on same line");
      assert.match(combinedOutput, /db\.js:1/, "Must report file:line for credential URI");
      assert.match(combinedOutput, /cert\.txt:1/, "Must report file:line for private key");
      assert.match(combinedOutput, /packages\/sub\/staged\.js/, "Must detect secret staged in Git index (MM)");

      // Subdirectory --target support
      const subDirRun = spawnSync(
        process.execPath,
        [INSTALL_CLI, "scan-secrets", "--target", path.join(tmpDir, "packages", "sub")],
        { env, encoding: "utf8" }
      );
      assert.equal(subDirRun.status, 1, "Expected exit 1 when scanning subdirectory containing staged secret");
      assert.match(`${subDirRun.stdout}\n${subDirRun.stderr}`, /staged\.js/);

      // Ensure raw secrets are masked and never leaked verbatim in output
      for (const secret of [
        rawGithubToken,
        rawPassword,
        rawUriSecret,
        rawUnquotedEnvPass,
        rawApiToken,
        rawMinifiedPass,
        rawStagedSecret,
      ]) {
        assert.ok(!combinedOutput.includes(secret), `Raw secret must be masked: ${secret.slice(0, 3)}...`);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("AC-05: sdlc-ship and core/AGENTS.md enforce pre-commit secret scan and user decision gate", () => {
    const agents = readLines("core/AGENTS.md");
    assert.ok(agents.lines.length <= 120, `core/AGENTS.md has ${agents.lines.length} lines (budget <= 120)`);
    assert.match(agents.content, /secret|segredo|senha/i);

    const ship = readLines("core/skills/sdlc-ship/SKILL.md");
    assert.ok(ship.lines.length <= 100, `sdlc-ship/SKILL.md has ${ship.lines.length} lines (budget <= 100)`);
    assert.match(ship.content, /scan-secrets/);
    assert.match(ship.content, /mascar|mask/i);
    assert.match(ship.content, /decid|decisão|pergunt/i);
  });

  it("AC-06: doctor, build, multi-IDE dist propagation, and repo self scan-secrets succeed", () => {
    const env = buildChildEnv();
    const map = readLines("docs/project/codebase-map.md");
    assert.ok(map.lines.length <= 150, `codebase-map.md has ${map.lines.length} lines (budget <= 150)`);

    const doctorOut = execFileSync(process.execPath, [INSTALL_CLI, "doctor"], {
      cwd: ROOT,
      env,
      encoding: "utf8",
    });
    assert.match(doctorOut, /Doctor finished with 0 error\(s\)\./);

    execFileSync(process.execPath, [INSTALL_CLI, "build"], {
      cwd: ROOT,
      env,
      encoding: "utf8",
    });

    const coreSession = fs.readFileSync(path.join(ROOT, "core/templates/session.md"), "utf8");
    const distTemplateTargets = [
      "dist/antigravity/templates/session.md",
      "dist/antigravity/skills/sdlc-init/references/templates/session.md",
      "dist/copilot/.github/skills/sdlc-init/references/templates/session.md",
      "dist/claude-code/.claude/skills/sdlc-init/references/templates/session.md",
    ];
    for (const target of distTemplateTargets) {
      assert.equal(
        fs.readFileSync(path.join(ROOT, target), "utf8"),
        coreSession,
        `Propagated template mismatch at ${target}`
      );
    }

    for (const skill of ["sdlc-session", "sdlc-spec", "sdlc-plan", "sdlc-implement", "sdlc-ship"]) {
      const src = fs.readFileSync(path.join(ROOT, `core/skills/${skill}/SKILL.md`), "utf8");
      assert.equal(fs.readFileSync(path.join(ROOT, `dist/antigravity/skills/${skill}/SKILL.md`), "utf8"), src);
      assert.equal(fs.readFileSync(path.join(ROOT, `dist/copilot/.github/skills/${skill}/SKILL.md`), "utf8"), src);
      assert.equal(fs.readFileSync(path.join(ROOT, `dist/claude-code/.claude/skills/${skill}/SKILL.md`), "utf8"), src);
    }

    const selfScan = spawnSync(process.execPath, [INSTALL_CLI, "scan-secrets", "--target", ROOT], {
      cwd: ROOT,
      env,
      encoding: "utf8",
    });
    assert.equal(
      selfScan.status,
      0,
      `Expected self scan-secrets to pass with 0, got ${selfScan.status}: ${selfScan.stdout}\n${selfScan.stderr}`
    );
    assert.match(selfScan.stdout, /\[OK\]/);
  });
});
