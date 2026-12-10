'use strict';

// Restore file mtimes under source/_posts from each file's latest Git commit
// timestamp so Hexo (`updated_option: 'mtime'`, `order_by: -updated`) produces
// deterministic "updated" dates and homepage ordering in GitHub Actions.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const repoRoot = path.resolve(__dirname, '..');
const targetDir = 'source/_posts';
const dryRun = process.argv.includes('--dry-run');

function isShallowRepo() {
  try {
    const out = execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
      cwd: repoRoot,
      encoding: 'utf8'
    }).trim();
    return out === 'true';
  } catch (_) {
    return false;
  }
}

function collectExistingFiles(relDir) {
  const result = new Set();
  function walk(currentRel) {
    const full = path.join(repoRoot, currentRel);
    for (const ent of fs.readdirSync(full, { withFileTypes: true })) {
      const childRel = path.posix.join(currentRel, ent.name);
      if (ent.isDirectory()) {
        walk(childRel);
      } else if (ent.isFile()) {
        result.add(childRel);
      }
    }
  }
  walk(relDir);
  return result;
}

if (isShallowRepo()) {
  console.warn('[restore-mtime] Warning: shallow Git clone detected; use fetch-depth: 0 for accurate mtimes.');
}

const existingFiles = collectExistingFiles(targetDir);
const raw = execFileSync(
  'git',
  ['-c', 'core.quotepath=false', 'log', '--format=COMMIT:%ct', '--name-only', '-z', '--', targetDir],
  { cwd: repoRoot, encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 }
);

const latestTimestamp = new Map();
let currentTs = null;

for (const token of raw.split('\0')) {
  if (!token) continue;
  // git log -z separates the commit header from its file list with a newline,
  // and separates individual file paths with NUL bytes.
  const parts = token.split('\n');
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('COMMIT:')) {
      const parsed = Number(part.slice('COMMIT:'.length));
      if (Number.isFinite(parsed) && parsed > 0) {
        currentTs = parsed;
      }
      continue;
    }
    if (currentTs !== null && existingFiles.has(part) && !latestTimestamp.has(part)) {
      latestTimestamp.set(part, currentTs);
    }
  }
}

let restored = 0;
for (const [relPath, ts] of latestTimestamp.entries()) {
  const fullPath = path.join(repoRoot, relPath);
  if (!dryRun) {
    fs.utimesSync(fullPath, ts, ts);
  }
  restored++;
}

const untouched = existingFiles.size - restored;
console.log(
  `[restore-mtime] ${dryRun ? '(dry-run) ' : ''}Restored ${restored}/${existingFiles.size} files under ${targetDir}` +
  (untouched > 0 ? ` (${untouched} untracked/unmatched left unchanged)` : '')
);
