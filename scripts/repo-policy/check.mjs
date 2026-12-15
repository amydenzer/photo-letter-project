#!/usr/bin/env node
// Checks every file tracked by git against the repository policy.
// Usage: node scripts/repo-policy/check.mjs
// Exits 1 and lists each violation when the policy is broken.

import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { findViolations } from './policy.mjs';

const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean)
  .map((path) => ({ path, size: statSync(path).size }));

const violations = findViolations(tracked, (path) => readFileSync(path));

if (violations.length === 0) {
  console.log(`Repository policy: ${tracked.length} tracked files checked, no violations.`);
} else {
  for (const { path, rule, message } of violations) {
    // GitHub Actions turns this format into an annotation on the file.
    if (process.env.GITHUB_ACTIONS) console.log(`::error file=${path},title=${rule}::${message}`);
    else console.error(`${path}\n  [${rule}] ${message}`);
  }
  console.error(`\nRepository policy: ${violations.length} violation(s). See docs/adr/0002-credentials-and-photograph-handling.md`);
  process.exitCode = 1;
}
