// PreToolUse (Bash and merge tools). Stops the ways around the Git hooks, and merging, which is hj's step.
// Exit code 2 blocks the command and shows the reason to Claude.
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8'));
const command = input.tool_input?.command ?? '';
// Quoted text (commit messages, PR bodies) may mention these commands without running them.
const bare = command.replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2\b/g, '').replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, '""');
const git = (sub, rest) => new RegExp(`\\bgit\\b(?:\\s+-[cC]\\s+\\S+|\\s+--?[\\w-]+(?:=\\S+)?)*\\s+${sub}\\b[^;&|\\n]*${rest}`).test(bare);

const reasons = [
  [git('(commit|push|merge)', '\\s--no-verify\\b') || git('commit', '\\s-[a-z]*n[a-z]*\\b'), 'Git 훅을 건너뛰지 않아요. 훅이 알려 준 문제를 고쳐 주세요.'],
  [/core\.hooksPath/.test(bare) || /\bgit\s+(-c|config)\b[^;&|\n]*core\.hooksPath/.test(command), 'Git 훅 위치를 바꾸지 않아요.'],
  [/\bgit\b[^;&|\n'"]*\bpush\b[^;&|\n]*\s['"]\+/.test(command) || git('push', '\\s(--force\\b|--force-with-lease\\b|-[a-z]*f[a-z]*\\b|\\+\\S)'), '강제 push는 하지 않아요. main을 브랜치에 merge해 주세요.'],
  [/^mcp__.*merge/i.test(input.tool_name ?? '') || /\bgh\b(\s+-\S+(\s+[^-\s]\S*)?)*\s+pr\s+merge\b/.test(bare) || /\bgh\s+api\b[^;&|\n]*\/pulls\/\d+\/merge\b/.test(bare), '병합은 hj가 해요. PR 링크를 알리고 멈춰 주세요.'],
];
const hit = reasons.find(([blocked]) => blocked);
if (hit) {
  console.error(`guard: ${hit[1]} (docs/harness/README.md 7번)`);
  process.exit(2);
}
