import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Returns this Worker's bindings. In production (Cloudflare Workers), uses
 * getCloudflareContext. In local `next dev`, falls back to SQLite.
 */

let localEnvCache: { DB: D1Database; AUTH_SECRET: string } | null = null;

export async function getEnv(): Promise<{
  DB: D1Database;
  AUTH_SECRET: string;
}> {
  // Production: Cloudflare Workers runtime has getCloudflareContext with both bindings
  const { env } = await getCloudflareContext({ async: true });
  const e = env as unknown as { DB: D1Database; AUTH_SECRET: string };
  if (e.DB && e.AUTH_SECRET) return e;

  // Local dev: fall back to SQLite (dynamic imports keep better-sqlite3 out of Worker bundle)
  if (!localEnvCache) {
    localEnvCache = await createLocalDevEnv();
  }
  return localEnvCache;
}

async function createLocalDevEnv(): Promise<{ DB: D1Database; AUTH_SECRET: string }> {
  const { readFileSync, existsSync, readdirSync } = await import("node:fs");
  const { resolve } = await import("node:path");
  const Database = (await import("better-sqlite3")).default;

  let authSecret = process.env.AUTH_SECRET ?? "";
  const devVarsPath = resolve(process.cwd(), ".dev.vars");
  if (existsSync(devVarsPath)) {
    const content = readFileSync(devVarsPath, "utf-8");
    const match = content.match(/^AUTH_SECRET=(.+)$/m);
    if (match) authSecret = match[1].trim();
  }
  if (!authSecret) authSecret = "dev-secret-change-me";

  const d1Dir = resolve(process.cwd(), ".wrangler/state/v3/d1/miniflare-D1DatabaseObject");
  let dbPath = "";
  if (existsSync(d1Dir)) {
    for (const entry of readdirSync(d1Dir)) {
      if (entry.endsWith(".sqlite") && !entry.startsWith("metadata")) {
        dbPath = resolve(d1Dir, entry);
        break;
      }
    }
  }
  if (!dbPath) {
    throw new Error(
      "No local D1 database found. Run: npx wrangler d1 execute clinic-db --local --file=./schema.sql"
    );
  }

  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function makeStatement(stmt: any) {
    return {
      all<T = Record<string, unknown>>() {
        const rows = stmt.all() as T[];
        return { results: rows };
      },
      first<T = Record<string, unknown>>() {
        const row = stmt.get() as T | undefined;
        return row ?? null;
      },
      run() {
        stmt.run();
        return { success: true };
      },
    };
  }

  const wrapper: D1Database = {
    prepare(sql: string) {
      const stmt = sqlite.prepare(sql);
      return {
        bind(...params: unknown[]) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const bound = stmt.bind(...params as [any]);
          return makeStatement(bound);
        },
        ...makeStatement(stmt),
      };
    },
    batch() { return []; },
    exec() { return { count: 0, duration: 0 }; },
  } as unknown as D1Database;

  return { DB: wrapper, AUTH_SECRET: authSecret };
}
