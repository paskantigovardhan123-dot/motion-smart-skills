#!/usr/bin/env node
/**
 * sync-android-assets.mjs
 * Copies single-source-of-truth repo folders (skills/, scripts/, tests/evals.json, docs)
 * into app/src/main/assets/repo/ and regenerates validation.json.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const DEST = path.join(ROOT, "app", "src", "main", "assets", "repo");

fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(path.join(DEST, "skills"), { recursive: true });
fs.mkdirSync(path.join(DEST, "scripts"), { recursive: true });
fs.mkdirSync(path.join(DEST, "tests"), { recursive: true });

fs.cpSync(path.join(ROOT, "skills"), path.join(DEST, "skills"), { recursive: true });
if (fs.existsSync(path.join(ROOT, "examples"))) {
  fs.cpSync(path.join(ROOT, "examples"), path.join(DEST, "examples"), { recursive: true });
}
for (const entry of fs.readdirSync(path.join(ROOT, "scripts"), { withFileTypes: true })) {
  if (entry.isFile() && !entry.name.endsWith(".pyc")) {
    fs.copyFileSync(path.join(ROOT, "scripts", entry.name), path.join(DEST, "scripts", entry.name));
  }
}
fs.copyFileSync(path.join(ROOT, "tests", "evals.json"), path.join(DEST, "tests", "evals.json"));
for (const doc of ["README.md", "AGENTS.md", ".env.example", "LICENSE"]) {
  if (fs.existsSync(path.join(ROOT, doc))) {
    fs.copyFileSync(path.join(ROOT, doc), path.join(DEST, doc));
  }
}

const report = execFileSync("node", ["scripts/validate-skills.mjs", "--json"], { encoding: "utf8" });
fs.writeFileSync(path.join(DEST, "validation.json"), report, "utf8");
console.log("Synced single source of truth -> app/src/main/assets/repo/");
