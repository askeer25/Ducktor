#!/usr/bin/env node
// Install Ducktor as an Antigravity plugin. Code is MIT.
//
//   node scripts/install-agy.js [targetDir]
//
// Antigravity automatically loads every Markdown file under <plugin>/rules/ as always-on rules.
// To keep the repository identical to upstream while avoiding unintended rule loading in projects
// where Ducktor is not enabled, this installer copies rules/ to duck-rules/ in the installed copy
// and rewrites the three internal references in that copy only.
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_TARGET = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'ducktor');
const COPY_DIRS = ['.antigravity-plugin', 'skills', 'library', 'cards', 'handbook', 'bin', 'assets', 'LICENSES'];
const COPY_FILES = ['hooks.json', 'LICENSE', 'README.md', 'INSTALL.md', 'CHANGELOG.md'];

function replaceInFile(file, pairs) {
  let text = fs.readFileSync(file, 'utf8');
  for (const [from, to] of pairs) {
    if (!text.includes(from)) throw new Error(`Expected text not found in ${file}: ${from}`);
    text = text.replace(from, to);
  }
  fs.writeFileSync(file, text, 'utf8');
}

function main() {
  const target = path.resolve(process.argv[2] || DEFAULT_TARGET);
  fs.mkdirSync(target, { recursive: true });
  for (const entry of fs.readdirSync(target)) {
    fs.rmSync(path.join(target, entry), { recursive: true, force: true });
  }

  for (const dir of COPY_DIRS) {
    fs.cpSync(path.join(ROOT, dir), path.join(target, dir), { recursive: true });
  }
  fs.cpSync(path.join(ROOT, 'rules'), path.join(target, 'duck-rules'), { recursive: true });
  for (const file of COPY_FILES) {
    fs.copyFileSync(path.join(ROOT, file), path.join(target, file));
  }

  replaceInFile(path.join(target, 'bin', 'duck.js'), [
    ["path.join(ROOT, 'rules', 'core.md')", "path.join(ROOT, 'duck-rules', 'core.md')"],
    ["path.join(ROOT, 'rules', 'core.md')", "path.join(ROOT, 'duck-rules', 'core.md')"],
    ["path.join(ROOT, 'rules', 'idle.md')", "path.join(ROOT, 'duck-rules', 'idle.md')"],
    ["path.join(root, 'rules', 'checkpoint.md')", "path.join(root, 'duck-rules', 'checkpoint.md')"],
  ]);
  replaceInFile(path.join(target, 'skills', 'duck', 'SKILL.md'), [
    ['插件根目录/rules/core.md', '插件根目录/duck-rules/core.md'],
    ['插件根目录/rules/idle.md', '插件根目录/duck-rules/idle.md'],
  ]);
  replaceInFile(path.join(target, 'skills', 'duck-skill', 'SKILL.md'), [
    ['插件根目录/rules/core.md', '插件根目录/duck-rules/core.md'],
  ]);

  console.log(`Installed Ducktor for Antigravity to: ${target}`);
}

main();
