// Stop. If work is left uncommitted, types, lint and rules must pass before Claude says it is done.
// Commits are covered by .githooks/pre-commit. Sends Claude back once at most.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8'));
if (input.stop_hook_active) process.exit(0);
const run = (command) => execSync(command, { cwd: process.env.CLAUDE_PROJECT_DIR, encoding: 'utf8', stdio: 'pipe' });
try {
  if (!run('git status --porcelain -- src content supabase scripts').trim()) process.exit(0);
} catch {
  process.exit(0); // not a Git checkout
}
try {
  run('npm run --silent typecheck && npm run --silent lint && npm run --silent rules && npm run --silent test');
} catch (error) {
  console.error(`stop: checks fail on the uncommitted work. Fix them, or say plainly what is broken.\n${`${error.stdout}${error.stderr}`.slice(-3000)}`);
  process.exit(2);
}
