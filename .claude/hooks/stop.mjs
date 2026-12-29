// Stop. If work is left uncommitted, the checks must pass before Claude says it is done.
// Commits are covered by .githooks/pre-commit. Sends Claude back once at most.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8'));
if (input.stop_hook_active) process.exit(0);
const run = (command, cwd) => execSync(command, { cwd, encoding: 'utf8', stdio: 'pipe' });
let root;
try {
  // In a worktree CLAUDE_PROJECT_DIR can be the original folder, so follow the session's own folder.
  root = run('git rev-parse --show-toplevel', input.cwd || process.env.CLAUDE_PROJECT_DIR).trim();
  if (!run('git status --porcelain -- src content supabase scripts docs', root).trim()) process.exit(0);
} catch {
  process.exit(0); // not a Git checkout
}
try {
  run('npm run --silent typecheck && npm run --silent lint && npm run --silent rules && npm run --silent trace && npm run --silent test', root);
} catch (error) {
  console.error(`stop: 커밋하지 않은 작업이 검사에 실패했어요. 고치거나, 무엇이 안 되는지 그대로 알려 주세요.\n${`${error.stdout}${error.stderr}`.slice(-3000)}`);
  process.exit(2);
}
