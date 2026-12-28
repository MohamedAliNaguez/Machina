/**
 * Weekly search report: the live check, plus the newest Search Console export when there is one.
 * Exports go in .local/seo/search-console/<date>/ and reports in .local/seo/reports/, both in the
 * primary checkout and out of this public repository.
 *
 *   npm run seo:weekly
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { openExport, report } from './search-console.mjs';

const shared = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
  encoding: 'utf8',
}).trim();
const home = join(dirname(shared), '.local', 'seo');
const today = new Date().toISOString().slice(0, 10);

const check = spawnSync(process.execPath, ['scripts/seo/check.mjs', '--external'], {
  encoding: 'utf8',
  windowsHide: true,
});
const exports = (await readdir(join(home, 'search-console')).catch(() => []))
  .filter((name) => /^\d{4}-\d{2}-\d{2}$/.test(name))
  .sort();
const [previous, latest] = [exports.at(-2), exports.at(-1)];
const folder = (name) => join(home, 'search-console', name);
const search = latest
  ? `Export of ${latest}${previous ? `, compared with ${previous}` : ''}.\n\n${report(
      await openExport(folder(latest)),
      previous && (await openExport(folder(previous))),
    )}`
  : 'No Search Console export yet. This part is unverified.';

await mkdir(join(home, 'reports'), { recursive: true });
const file = join(home, 'reports', `${today}.md`);
await writeFile(
  file,
  `# Search report ${today}\n\n## Live site\n\n${check.stdout.trim() || check.stderr.trim()}\n\n${search}\n`,
);
console.log(`${check.stdout.trim().split('\n').at(-1)}\nReport: ${file}`);
process.exitCode = check.status ?? 1;
