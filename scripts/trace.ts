/**
 * Keeps docs/harness/검증-대응표.md true: every requirement has a row, and every test it names exists.
 * Run: npm run trace
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const TABLE = 'docs/harness/검증-대응표.md';
const PHONE = 'docs/harness/실기기-체크리스트.md';
/** MVP requirements copied from PRD v4.3, which is not in this repository. Update by hand when it changes. */
const REQUIRED = [
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => `FR-INFO-0${n}`), ...[1, 2, 3, 4, 5].map((n) => `FR-CARD-0${n}`),
  'FR-REC-01', 'FR-REC-05', 'FR-REC-06', 'FR-REC-08', 'FR-SHARE-01', 'FR-SHARE-02', 'FR-DATA-01', 'FR-DATA-02', 'FR-DATA-03',
];
const STATES = ['예정', '진행', '완료'];

const read = (path: string) => {
  try { return readFileSync(path, 'utf8'); } catch { return ''; } // deleted but not staged
};
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '--', 'src'], { encoding: 'utf8' }).split('\n');
const tests = new Set(
  files.filter((f) => f.endsWith('.test.ts')).flatMap((f) => [...read(f).matchAll(/^\s*(?:it|test)(?:\.each\([\s\S]*?\))?\(\s*(['"`])(.+?)\1/gm)].map((m) => m[2])),
);
const phone = readFileSync(PHONE, 'utf8');
const problems: string[] = [];
const seen: string[] = [];

readFileSync(TABLE, 'utf8').split('\n').forEach((line, i) => {
  const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
  const state = cells.at(-2) ?? '';
  if (cells.length < 5 || cells[0] === 'ID' || cells[0] === '항목' || /^-+$/.test(cells[0])) return;
  const at = `${TABLE}:${i + 1} ${cells[0]}`;
  const byId = cells.length === 6;
  if (byId) seen.push(cells[0]);
  const [named, other] = byId ? [cells[2], cells[3]] : [cells[1], cells[2]];
  if (!STATES.includes(state)) problems.push(`${at} — 상태는 예정, 진행, 완료 중 하나예요: ${state}`);
  if (state === '완료' && !named && !other) problems.push(`${at} — 완료인데 확인 방법이 없어요`);
  if (byId && state === '진행' && !cells[5]) problems.push(`${at} — 진행인데 남은 것이 없어요`);
  for (const [, name] of named.matchAll(/`([^`]+)`/g)) if (!tests.has(name)) problems.push(`${at} — 이런 테스트가 없어요: ${name}`);
  for (const [id] of other.matchAll(/D-\d+/g)) if (!phone.includes(`| ${id} |`)) problems.push(`${at} — ${PHONE}에 ${id}가 없어요`);
});
for (const id of REQUIRED) {
  const count = seen.filter((s) => s === id).length;
  if (count !== 1) problems.push(`${TABLE} — ${id} 행이 ${count}개예요`);
}

if (problems.length) {
  console.error(`trace: ${problems.length}건\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`trace: ok (${seen.length} requirements, ${tests.size} tests)`);
