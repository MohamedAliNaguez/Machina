/**
 * Publishes the website when its content or code has changed: build, test, push to GitHub, deploy and
 * check the live site. A failed post-deploy check leaves an incident for Claude to review.
 *
 *   npm run site:publish             publish if something changed
 *   npm run site:publish -- --check  build and report what would change, without publishing
 *
 * Exit codes: 0 done or nothing to do, 2 French or Spanish text missing, 1 anything else.
 */
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const checkOnly = process.argv.includes('--check');
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const env = {
  ...process.env,
  PLAYWRIGHT_CHROMIUM_EXECUTABLE:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || (existsSync(edge) ? edge : ''),
};
const git = (...args) => {
  const result = spawnSync('git', args, { encoding: 'utf8', windowsHide: true });
  if (result.status !== 0) throw new Error(`git ${args.join(' ')}: ${result.stderr.trim()}`);
  return result.stdout.trim();
};
const primary = dirname(git('rev-parse', '--path-format=absolute', '--git-common-dir'));
const releases = join(primary, '.local', 'releases');
await mkdir(releases, { recursive: true });
const incident = join(releases, 'live-problem.txt');
const record = join(releases, 'latest.json');

/** Run a project command and keep its output in .local/releases. */
function run(name, args, extra = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, {
      env: { ...env, ...extra },
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    for (const stream of [child.stdout, child.stderr])
      stream.on('data', (data) => (output += data));
    child.on('exit', async (code) => {
      await writeFile(join(releases, `${name}.log`), output);
      resolve({ name, code: code ?? 1, output });
    });
  });
}
const stop = (message, code = 1) => {
  console.error(`Stopped, nothing published: ${message}`);
  process.exit(code);
};
const must = (result) => {
  if (result.code !== 0)
    stop(`${result.name} failed.\n${result.output.trim().split('\n').slice(-40).join('\n')}`);
  return result;
};
const tsx = 'node_modules/tsx/dist/cli.mjs';
const build = async () => {
  const result = await run('build', ['scripts/cloudflare-pages.mjs', 'build']);
  const missing = result.output.indexOf('Translations are incomplete');
  if (missing !== -1) stop(result.output.slice(missing).trim(), 2);
  must(result);
};
async function manifest() {
  const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).replaceAll('\\', '/'))
    .sort();
  return Object.fromEntries(
    await Promise.all(
      files.map(async (file) => [
        file.slice('dist/'.length),
        createHash('sha256')
          .update(await readFile(file))
          .digest('hex')
          .slice(0, 16),
      ]),
    ),
  );
}

if (git('branch', '--show-current') !== 'claude/technicsan')
  stop('run this from the claude/technicsan worktree.');
if (!checkOnly && existsSync(incident))
  stop('A production release is unresolved. Read ' + incident + ' and follow docs/OPERATIONS.md.');
// A release that stopped earlier leaves its recalculated sitemap dates behind.
if (git('status', '--porcelain') === 'M src/data/page-dates.json')
  git('checkout', '--', 'src/data/page-dates.json');
if (git('status', '--porcelain')) stop('commit or remove the uncommitted changes first.');
git('fetch', 'origin', 'main');
if (spawnSync('git', ['merge-base', '--is-ancestor', 'origin/main', 'HEAD']).status !== 0)
  stop('GitHub main has commits that this branch does not. Merge them first.');

console.log('Building from the published Sanity content…');
await build();
const latest = JSON.parse(await readFile(record, 'utf8').catch(() => '{"files":{}}'));
const files = await manifest();
const changed = [...new Set([...Object.keys(files), ...Object.keys(latest.files)])].filter(
  (file) => files[file] !== latest.files[file],
);
const unpushed = git('rev-list', '--count', 'origin/main..HEAD') !== '0';
const changedPages = changed.filter((file) => file.endsWith('.html'));
console.log(
  changed.length
    ? `${changed.length} files differ from the last release, including ${changedPages.length} pages:\n${changedPages.slice(0, 60).join('\n')}`
    : 'The website matches the last release.',
);
if (checkOnly || (!changed.length && !unpushed)) {
  console.log(checkOnly ? 'Check only: nothing published.' : 'Nothing to publish.');
  process.exit(0);
}

must(await run('dates', ['scripts/page-dates.mjs']));
if (git('status', '--porcelain')) {
  must(
    await run('format', [
      'node_modules/prettier/bin/prettier.cjs',
      '--write',
      'src/data/page-dates.json',
    ]),
  );
  console.log('Sitemap dates changed. Building again…');
  await build();
}

console.log('Testing…');
const server = spawn(
  process.execPath,
  ['scripts/astro.mjs', 'dev', '--host', '127.0.0.1', '--port', '4331', '--ignore-lock'],
  {
    env: { ...env, SANITY_PIN_PUBLISHED_CONTENT: 'true' },
    stdio: 'ignore',
    windowsHide: true,
  },
);
const stopServer = () =>
  process.platform === 'win32'
    ? spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
    : server.kill();
process.on('exit', stopServer);
const baseURL = 'http://127.0.0.1:4331';
let ready = false;
for (let attempt = 0; attempt < 90 && !ready; attempt++) {
  ready = await fetch(`${baseURL}/es/`).then(
    (response) => response.ok,
    () => false,
  );
  if (!ready) await new Promise((resolve) => setTimeout(resolve, 1000));
}
if (!ready) stop('the local test server did not start.');
// Every browser test always runs. PUBLISH_TEST_GROUPS=2 runs fewer at once on a busy computer.
const groups = Number(process.env.PUBLISH_TEST_GROUPS) || 4;
const units = (await readdir('tests')).filter((file) => file.endsWith('.test.ts'));
const results = await Promise.all([
  run('format', ['node_modules/prettier/bin/prettier.cjs', '--check', '.']),
  run('unit-tests', [tsx, '--test', ...units.map((file) => `tests/${file}`)]),
  ...Array.from({ length: groups }, (_, index) => index + 1).map((shard) =>
    run(
      `browser-tests-${shard}`,
      [
        'node_modules/@playwright/test/cli.js',
        'test',
        `--shard=${shard}/${groups}`,
        '--output',
        join(releases, `browser-tests-${shard}`),
      ],
      { PLAYWRIGHT_BASE_URL: baseURL },
    ),
  ),
]);
stopServer();
results.forEach(must);
console.log(must(await run('page-check', ['scripts/check-pages.mjs'])).output.trim());

if (git('status', '--porcelain')) {
  git('add', 'src/data/page-dates.json');
  git('commit', '-m', 'Update sitemap dates for changed pages');
  if (git('status', '--porcelain')) stop('the tests left unexpected changes in the project.');
}
const commit = git('rev-parse', 'HEAD');
git('-C', primary, 'merge', '--ff-only', commit);
git('push', 'origin', `${commit}:refs/heads/main`);
console.log(`Pushed ${commit.slice(0, 7)} to GitHub main. Publishing…`);
const previous = latest.address ?? 'the last known-good production deployment in Cloudflare';
const rollback = ['Rollback target: ' + previous, 'Procedure: docs/OPERATIONS.md#roll-back'].join(
  '\n',
);
await writeFile(incident, 'Production deployment started for ' + commit + '.\n' + rollback + '\n', {
  flag: 'wx',
});
const deployed = await run('deploy', ['scripts/cloudflare-pages.mjs', 'deploy', '--skip-build']);
if (deployed.code !== 0) {
  const alert = [
    'PRODUCTION RELEASE ALERT: Deploy command failed for ' +
      commit +
      '. Check Cloudflare before retrying.',
    rollback,
    'See deploy.log.',
  ].join('\n');
  await writeFile(incident, alert + '\n');
  console.error(alert);
  process.exit(1);
}
const address = deployed.output.match(/https:\/\/[a-z0-9]+\.[a-z0-9-]+\.pages\.dev/)?.[0];
await writeFile(
  incident,
  'Production deployment ' +
    (address ?? commit) +
    ' is awaiting live verification.\n' +
    rollback +
    '\n',
);

// Cloudflare can take a moment to serve the new version everywhere.
let live;
for (let attempt = 0; attempt < 6; attempt++) {
  await new Promise((resolve) => setTimeout(resolve, 10000));
  live = await run('live-audit', ['scripts/verify-launch.mjs', '--audit', '--live']);
  if (live.code === 0) break;
}
const pages = await run('live-page-check', ['scripts/check-pages.mjs', '--live']);
const failed = [live, pages].filter((result) => result.code !== 0);
if (failed.length) {
  const problem = failed
    .map(({ name, output }) => name + ' failed:\n' + output.trim().slice(-3000))
    .join('\n\n');
  const alert = [
    'PRODUCTION RELEASE ALERT: ' + (address ?? commit) + ' was deployed, but live checks failed.',
    rollback,
    '',
    problem,
  ].join('\n');
  await writeFile(incident, alert + '\n');
  console.error(alert);
  process.exit(1);
}
await writeFile(
  record,
  JSON.stringify({ commit, address, previous: latest.address, files: await manifest() }, null, 2),
);
await rm(incident);
console.log(
  `${pages.output.trim()}\nPublished ${address ?? commit}. Previous: ${latest.address ?? 'see Cloudflare'}.`,
);
