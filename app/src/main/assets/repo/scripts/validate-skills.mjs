#!/usr/bin/env node
/**
 * validate-skills.mjs
 * Validates all Agent Skills under skills/ against agentskills.io + strict web ZIP rules.
 * Usage: node scripts/validate-skills.mjs [--json]
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const SKILLS_DIR_FLAG = process.argv.indexOf("--skills-dir");
const SKILLS_DIR = SKILLS_DIR_FLAG >= 0 && process.argv[SKILLS_DIR_FLAG + 1]
  ? path.resolve(process.argv[SKILLS_DIR_FLAG + 1])
  : path.join(ROOT, "skills");
const AS_JSON = process.argv.includes("--json");

const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DESC_MIN = 140;
const DESC_MAX = 190;
const MAX_LINES = 450;

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return { ok: false, data: {}, body: text, yamlWarnings: [] };
  const raw = m[1];
  const body = text.slice(m[0].length);
  const data = {};
  const yamlWarnings = [];
  let currentKey = null;
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (/^\s+/.test(line) && currentKey === "metadata") {
      data.metadata = data.metadata || {};
      const kv = line.trim().match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
      if (kv) data.metadata[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
      continue;
    }
    const kv = line.match(/^([a-zA-Z0-9_-]+):(.*)$/);
    if (kv) {
      currentKey = kv[1];
      const rawVal = kv[2];
      const trimmed = rawVal.trim();
      const isQuoted = (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
                       (trimmed.startsWith("'") && trimmed.endsWith("'"));
      if (currentKey === "description" && rawVal !== rawVal.trimEnd()) {
        yamlWarnings.push("description has trailing whitespace");
      }
      if (!isQuoted && /:\s|:\d/.test(trimmed) && currentKey !== "metadata" && trimmed !== "") {
        yamlWarnings.push(`unquoted colon in '${currentKey}' (wrap value in double quotes)`);
      }
      data[currentKey] = trimmed === "" ? {} : trimmed.replace(/^["']|["']$/g, "");
    }
  }
  return { ok: true, data, body, yamlWarnings };
}

function findLocalRefs(body) {
  const hits = new Set();
  const re = /`((?:references|assets|scripts)\/[a-zA-Z0-9._\-/]+)`/g;
  let m;
  while ((m = re.exec(body)) !== null) hits.add(m[1]);
  return [...hits];
}

function main() {
  if (!fs.existsSync(SKILLS_DIR)) {
    console.error(`ERROR: skills directory not found at ${SKILLS_DIR}`);
    process.exit(1);
  }

  const dirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort();

  const results = [];
  let hasFailure = false;

  for (const folder of dirs) {
    const skillDir = path.join(SKILLS_DIR, folder);
    const skillFile = path.join(skillDir, "SKILL.md");
    const errors = [];

    if (!fs.existsSync(skillFile)) {
      errors.push("Missing SKILL.md");
      results.push({ folder, pass: false, lines: 0, descLen: 0, errors });
      hasFailure = true;
      continue;
    }

    const content = fs.readFileSync(skillFile, "utf8");
    const lines = content.split(/\r?\n/).length;
    const { ok, data, body, yamlWarnings } = parseFrontmatter(content);

    if (!ok) errors.push("Missing YAML frontmatter block");
    errors.push(...yamlWarnings);
    if (!data.name) errors.push("Missing frontmatter: name");
    if (data.name !== folder) errors.push(`name '${data.name}' != folder '${folder}'`);
    if (data.name && (!NAME_RE.test(data.name) || data.name.length > 64)) {
      errors.push("name must be 1-64 chars lowercase kebab-case");
    }

    const desc = typeof data.description === "string" ? data.description : "";
    if (!desc.trim()) errors.push("Missing frontmatter: description");
    if (desc.length < DESC_MIN || desc.length > DESC_MAX) {
      errors.push(`description length ${desc.length} outside ${DESC_MIN}-${DESC_MAX} chars`);
    }

    if (!data.license) errors.push("Missing frontmatter: license");
    if (!data.compatibility) errors.push("Missing frontmatter: compatibility");
    if (!data.metadata || typeof data.metadata !== "object") {
      errors.push("Missing frontmatter: metadata block");
    }

    if (lines > MAX_LINES) errors.push(`SKILL.md exceeds ${MAX_LINES} lines (${lines})`);

    // Check referenced relative files inside this skill folder (1-level deep)
    const refs = findLocalRefs(body);
    for (const rel of refs) {
      if (rel.startsWith("scripts/")) {
        const rootScript = path.join(ROOT, rel);
        const localScript = path.join(skillDir, rel);
        if (!fs.existsSync(rootScript) && !fs.existsSync(localScript)) {
          errors.push(`Broken script link: ${rel}`);
        }
      } else {
        const target = path.join(skillDir, rel);
        if (!fs.existsSync(target)) {
          errors.push(`Broken relative link: ${rel}`);
        }
        const depth = rel.split("/").length;
        if (depth > 2) errors.push(`Reference nested too deeply: ${rel}`);
      }
    }

    const pass = errors.length === 0;
    if (!pass) hasFailure = true;
    results.push({ folder, name: data.name || "", pass, lines, descLen: desc.length, errors });
  }

  if (AS_JSON) {
    console.log(JSON.stringify({ total: results.length, pass: !hasFailure, results }, null, 2));
  } else {
    console.log("\n=== motion-smart-skills Validation Report ===");
    console.log("SKILL".padEnd(32), "LINES".padEnd(8), "DESC".padEnd(8), "STATUS");
    console.log("-".repeat(62));
    for (const r of results) {
      const status = r.pass ? "PASS" : `FAIL (${r.errors.join("; ")})`;
      console.log(
        r.folder.padEnd(32),
        `${r.lines}/${MAX_LINES}`.padEnd(8),
        `${r.descLen}c`.padEnd(8),
        status
      );
    }
    console.log("-".repeat(62));
    console.log(`Total: ${results.length} skills | ${hasFailure ? "FAILED" : "ALL PASSED"}\n`);
  }

  process.exit(hasFailure ? 1 : 0);
}

main();
