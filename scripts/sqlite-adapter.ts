import { DatabaseSync } from 'node:sqlite';
import type { D1Database } from '@cloudflare/workers-types';
import { readFileSync } from 'node:fs';
export function createLocalDatabase(path = ':memory:') {
  const sqlite = new DatabaseSync(path);
  sqlite.exec(readFileSync(new URL('../migrations/0001_enquiries.sql', import.meta.url), 'utf8'));
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    const version = sqlite.prepare('PRAGMA user_version').get()?.user_version;
    for (const [index, file] of [
      '0002_french_enquiries.sql',
      '0003_spanish_enquiries.sql',
    ].entries())
      if (Number(version) <= index) {
        sqlite.exec(readFileSync(new URL(`../migrations/${file}`, import.meta.url), 'utf8'));
        sqlite.exec(`PRAGMA user_version = ${index + 1}`);
      }
    sqlite.exec('COMMIT');
  } catch (error) {
    sqlite.exec('ROLLBACK');
    sqlite.close();
    throw error;
  }
  const prepare = (query: string) => {
    let values: unknown[] = [];
    const statement = {
      bind(...args: unknown[]) {
        values = args;
        return statement;
      },
      async first<T>() {
        return (sqlite.prepare(query).get(...(values as (string | number | null)[])) ||
          null) as T | null;
      },
      async all<T>() {
        return {
          success: true,
          results: sqlite.prepare(query).all(...(values as (string | number | null)[])) as T[],
        };
      },
      async run() {
        const result = sqlite.prepare(query).run(...(values as (string | number | null)[]));
        return { success: true, meta: { changes: result.changes } };
      },
    };
    return statement;
  };
  return { db: { prepare } as unknown as D1Database, close: () => sqlite.close(), sqlite };
}
