// PreToolUse (Bash). Stops the ways around the Git hooks, and merging, which is hj's step.
// Exit code 2 blocks the command and shows the reason to Claude.
import { readFileSync } from 'node:fs';

const command = JSON.parse(readFileSync(0, 'utf8')).tool_input?.command ?? '';
// Quoted text (commit messages, PR bodies) may mention these commands without running them.
const bare = command.replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2\b/g, '').replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, '""');
const git = (sub, rest) => new RegExp(`\\bgit\\b(?:\\s+-[cC]\\s+\\S+)*\\s+${sub}\\b[^;&|\\n]*${rest}`).test(bare);

const reasons = [
  [git('(commit|push|merge)', '\\s--no-verify\\b') || git('commit', '\\s-[a-z]*n[a-z]*\\b'), 'Do not skip the Git hooks. Fix what they report.'],
  [/core\.hooksPath/.test(bare), 'Do not change where the Git hooks live.'],
  [git('push', '\\s(--force\\b|--force-with-lease\\b|-[a-z]*f[a-z]*\\b|\\+\\S)'), 'No force pushes. Merge main into the branch instead.'],
  [/\bgh\s+pr\s+merge\b/.test(bare) || /\bgh\s+api\b[^;&|\n]*\/pulls\/\d+\/merge\b/.test(bare), 'hj merges. Report the PR and stop.'],
];
const hit = reasons.find(([blocked]) => blocked);
if (hit) {
  console.error(`guard: ${hit[1]} (docs/workflow.md)`);
  process.exit(2);
}
