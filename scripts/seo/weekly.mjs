/**
 * Weekly search report: the live check, plus the newest Search Console export and Google's view of
 * every page when there is one. Fails on site problems and on new structured data errors.
 * Exports go in .local/seo/search-console/<date>/ and reports in .local/seo/reports/, both in the
 * primary checkout and out of this public repository.
 *
 *   npm run seo:weekly
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pagesReport, reviewPages } from './google-pages.mjs';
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

const inspection = (name) =>
  name && readFile(join(folder(name), 'Inspection.json'), 'utf8').then(JSON.parse, () => undefined);
const [pages, pagesBefore] = [await inspection(latest), await inspection(previous)];
const { problems, failed } = pages ? reviewPages(pages, pagesBefore) : { problems: [], failed: [] };
const google = pages
  ? pagesReport(pages, pagesBefore)
  : "## Google's view of the pages\n\nNo inspection saved yet. This part is unverified.";

await mkdir(join(home, 'reports'), { recursive: true });
const file = join(home, 'reports', `${today}.md`);
await writeFile(
  file,
  `# Search report ${today}\n\n## Live site\n\n${check.stdout.trim() || check.stderr.trim()}\n\n${google}\n\n${search}\n`,
);
console.log(
  `${check.stdout.trim().split('\n').at(-1)}\n${
    pages
      ? `Problems Google reports on pages: ${problems.length}${failed.length ? `. NOT inspected: ${failed.length}` : ''}`
      : 'Pages not inspected by Google.'
  }\nReport: ${file}`,
);
// A check that was stopped has no status and counts as failed.
process.exitCode = (check.status ?? 1) || (problems.length ? 1 : 0);
