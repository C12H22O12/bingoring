/**
 * Checks the CLAUDE.md rules that types, lint and tests cannot see. Run: npm run rules
 * Prints every breach as "path:line — rule — text" and exits 1.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** Not copy: letters that are part of the artwork. Written as path:pattern. */
const COPY_ALLOWED = ['src/features/share/panelArt.ts:JAMSIL_LETTERS'];
/** White on photos is drawn on a canvas, where token classes do not apply. */
const COLOUR_ALLOWED = ['src/features/share/drawCard.ts'];
/** Addresses the app may link to or call. A new one is a decision for hj. */
const HOSTS_ALLOWED = ['map.kakao.com'];

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const files = git('ls-files', '-co', '--exclude-standard').split('\n').filter(Boolean);
const read = (path: string) => {
  try { return readFileSync(path, 'utf8'); } catch { return ''; } // deleted but not staged
};
const breaches: string[] = [];

/** Blanks comments but keeps line numbers. */
const code = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/(^|[^:])\/\/.*/g, '$1');

for (const path of files.filter((f) => /^src\/.*\.tsx?$/.test(f) && !f.includes('.test.'))) {
  code(read(path)).split('\n').forEach((line, i) => {
    const at = (rule: string) => `${path}:${i + 1} — ${rule} — ${line.trim().slice(0, 90)}`;
    if (/[가-힣]/.test(line) && !COPY_ALLOWED.some((a) => path === a.split(':')[0] && new RegExp(a.split(':')[1]).test(line))) {
      breaches.push(at('Korean copy belongs in src/locales/ko.json'));
    }
    if (/#[0-9a-fA-F]{3,8}\b/.test(line) && !COLOUR_ALLOWED.includes(path)) breaches.push(at('raw colour, use a token'));
    if (/\bteam\w*(\?\.id)?\s*[!=]==\s*['"]/i.test(line) && path.endsWith('.tsx')) breaches.push(at('no branching on a team'));
    for (const [, host] of line.matchAll(/https?:\/\/([^/\s"'`)$]+)/g)) {
      if (!HOSTS_ALLOWED.includes(host)) breaches.push(at(`outside address ${host}`));
    }
  });
}

// Secrets. The pattern is split so that this file does not match itself.
const SECRET = new RegExp(['sb_' + 'secret_\\w{8,}', 'eyJ' + '[\\w-]{20,}\\.[\\w-]{20,}\\.[\\w-]{10,}', '-----BEGIN [A-Z ]*' + 'PRIVATE KEY'].join('|'));
for (const path of files) {
  if (/(^|\/)\.env(\..+)?$/.test(path) && !path.endsWith('.env.example')) breaches.push(`${path} — environment files are not committed`);
  if (/\.(png|woff2?|ico|jpe?g)$/.test(path)) continue;
  read(path).split('\n').forEach((line, i) => {
    if (SECRET.test(line)) breaches.push(`${path}:${i + 1} — looks like a secret (value not shown)`);
  });
}

// Imports leave the extension out, and macOS ignores case: Foo.tsx and foo.ts are one module there and two on Linux.
const deleted = new Set(git('ls-files', '-d').split('\n'));
const withoutExtension = (path: string) => path.replace(/(\.d)?\.[^./]+$/, '');
const byName = new Map<string, string[]>();
for (const path of files.filter((f) => !deleted.has(f))) {
  const name = withoutExtension(path);
  const same = byName.get(name.toLowerCase()) ?? [];
  const clash = same.find((other) => withoutExtension(other) !== name);
  if (clash) breaches.push(`${path} — name differs only in case from ${clash}`);
  byName.set(name.toLowerCase(), [...same, path]);
}

// Tables: row level security and an access case for each one.
const sql = files.filter((f) => /^supabase\/migrations\/.*\.sql$/.test(f)).map(read).join('\n').replace(/--.*/g, '');
const access = read('supabase/tests/access.test.sql');
const loops = [...sql.matchAll(/array\s*\[([^\]]*)\][\s\S]*?end loop/gi)].filter((m) => /enable row level security/i.test(m[0]));
for (const [, table] of sql.matchAll(/create table (?:if not exists )?public\.(\w+)/gi)) {
  const secured = new RegExp(`alter table public\\.${table} enable row level security`, 'i').test(sql) || loops.some((m) => m[1].includes(`'${table}'`));
  if (!secured) breaches.push(`supabase/migrations — table ${table} has no row level security`);
  if (!new RegExp(`public\\.${table}\\b`).test(access)) breaches.push(`supabase/tests/access.test.sql — no case for table ${table}`);
}

// Migrations already on dev or main are never edited. dev alone would miss an edit that reached dev, in the PR from dev to main.
for (const branch of ['dev', 'main']) {
  try {
    const base = git('merge-base', `origin/${branch}`, 'HEAD').trim();
    const edited = git('diff', '--name-only', '--no-renames', '--diff-filter=MD', base, '--', 'supabase/migrations').trim();
    for (const path of edited.split('\n').filter(Boolean)) breaches.push(`${path} — already on ${branch}; add a new migration instead`);
  } catch {
    if (process.env.CI) breaches.push(`origin/${branch} is missing, so migrations could not be compared`);
    else console.warn(`rules: origin/${branch} not found, skipped that migration comparison`);
  }
}

if (breaches.length) {
  console.error(`rules: ${breaches.length} breach(es)\n${breaches.join('\n')}`);
  process.exit(1);
}
console.log('rules: ok');
