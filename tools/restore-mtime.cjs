'use strict';

// Restore deterministic file mtimes under source/_posts so Hexo
// (`updated_option: 'mtime'`, `order_by: -updated`) preserves exact homepage
// ordering and ZH/EN updated-date parity in GitHub Actions and local builds.
//
// How it works:
//   1. Seeds canonical historical timestamps from `tools/mtime-baseline.json`
//      (anchored at `baselineCommit`), avoiding historical bulk-refactor commits
//      (media moves, LaTeX fixes, bilingual migrations) hijacking homepage order.
//   2. Walks commits strictly AFTER `baselineCommit` (`<baseline>..HEAD`) and
//      applies real commit timestamps to newly added or edited posts, while
//      skipping any future commit whose message contains `[skip-mtime]` or
//      which touches >= `bulkThreshold` Chinese posts at once.
//   3. Syncs every `*_en.md` twin's mtime to match its sibling Chinese `.md`
//      file so EN articles always show the exact same "Last updated" date.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const repoRoot = path.resolve(__dirname, '..');
const targetDir = 'source/_posts';
const baselinePath = path.join(__dirname, 'mtime-baseline.json');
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

function commitExists(sha) {
  if (!sha) return false;
  try {
    execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], {
      cwd: repoRoot,
      stdio: 'ignore'
    });
    return true;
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

function parseGitCommits(rangeArgs) {
  const raw = execFileSync(
    'git',
    [
      '-c', 'core.quotepath=false',
      'log',
      ...rangeArgs,
      '--format=COMMIT:%H\x1f%ct\x1f%s',
      '--name-only',
      '-z',
      '--',
      targetDir
    ],
    { cwd: repoRoot, encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 }
  );

  const commits = [];
  let current = null;

  for (const token of raw.split('\0')) {
    if (!token) continue;
    for (const part of token.split('\n')) {
      if (!part) continue;
      if (part.startsWith('COMMIT:')) {
        const [hash, tsStr, ...subjParts] = part.slice('COMMIT:'.length).split('\x1f');
        const ts = Number(tsStr);
        current = {
          hash: hash || '',
          ts: Number.isFinite(ts) && ts > 0 ? ts : null,
          subject: subjParts.join('\x1f') || '',
          files: []
        };
        commits.push(current);
      } else if (current) {
        current.files.push(part);
      }
    }
  }
  return commits;
}

if (isShallowRepo()) {
  console.warn('[restore-mtime] Warning: shallow Git clone detected; use fetch-depth: 0 for accurate mtimes.');
}

const existingFiles = collectExistingFiles(targetDir);
const resolvedTs = new Map();

let baselineCommit = null;
let bulkThreshold = 20;
let baselineLoaded = 0;

if (fs.existsSync(baselinePath)) {
  const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
  baselineCommit = baseline.baselineCommit || null;
  if (Number.isInteger(baseline.bulkThreshold) && baseline.bulkThreshold > 0) {
    bulkThreshold = baseline.bulkThreshold;
  }
  const filesObj = baseline.files || {};
  for (const [relPath, ts] of Object.entries(filesObj)) {
    if (existingFiles.has(relPath) && Number.isFinite(ts) && ts > 0) {
      resolvedTs.set(relPath, ts);
      baselineLoaded++;
    }
  }
}

// Walk post-baseline commits (newest -> oldest). Apply the newest non-skipped
// commit timestamp per touched file, overriding baseline when a post is genuinely updated.
let skippedCommits = 0;
let postBaselineUpdates = 0;

if (baselineCommit && commitExists(baselineCommit)) {
  const postCommits = parseGitCommits([`${baselineCommit}..HEAD`]);
  const postLatest = new Map();

  for (const c of postCommits) {
    if (c.ts === null) continue;
    const isSkipTagged = /\[skip-mtime\]/i.test(c.subject);
    const zhMdTouched = c.files.filter((f) => f.endsWith('.md') && !f.endsWith('_en.md'));
    const isBulk = zhMdTouched.length >= bulkThreshold;
    if (isSkipTagged || isBulk) {
      skippedCommits++;
      continue;
    }
    for (const f of c.files) {
      if (existingFiles.has(f) && !postLatest.has(f)) {
        postLatest.set(f, c.ts);
      }
    }
  }

  for (const [relPath, ts] of postLatest.entries()) {
    resolvedTs.set(relPath, ts);
    postBaselineUpdates++;
  }
}

// Fallback: for any existing file still without a timestamp (e.g., if baseline
// was absent or a file was missed), query full Git history.
const missingBeforeFallback = [...existingFiles].filter((f) => !resolvedTs.has(f) && !f.endsWith('_en.md'));
if (missingBeforeFallback.length > 0) {
  const allCommits = parseGitCommits([]);
  for (const c of allCommits) {
    if (c.ts === null) continue;
    for (const f of c.files) {
      if (existingFiles.has(f) && !resolvedTs.has(f)) {
        resolvedTs.set(f, c.ts);
      }
    }
  }
}

// Sync every `*_en.md` twin's timestamp to match its sibling Chinese `.md` file
// so EN posts always display the exact same "Last updated" date as ZH posts.
let syncedTwins = 0;
for (const relPath of existingFiles) {
  if (!relPath.endsWith('_en.md')) continue;
  const zhRel = relPath.slice(0, -'_en.md'.length) + '.md';
  if (resolvedTs.has(zhRel)) {
    resolvedTs.set(relPath, resolvedTs.get(zhRel));
    syncedTwins++;
  }
}

let restored = 0;
for (const [relPath, ts] of resolvedTs.entries()) {
  const fullPath = path.join(repoRoot, relPath);
  if (!dryRun) {
    fs.utimesSync(fullPath, ts, ts);
  }
  restored++;
}

const untouched = existingFiles.size - restored;
console.log(
  `[restore-mtime] ${dryRun ? '(dry-run) ' : ''}Restored ${restored}/${existingFiles.size} files under ${targetDir} ` +
  `(baseline: ${baselineLoaded}, post-baseline updates: ${postBaselineUpdates}, synced EN twins: ${syncedTwins}, skipped bulk/tagged commits: ${skippedCommits}` +
  (untouched > 0 ? `, untouched: ${untouched}` : '') + ')'
);
