import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { sql } from "drizzle-orm";
import { MIGRATION_SQL } from "./migrations";

// PostgreSQL local:
// - DATABASE_URL definido  → PostgreSQL real via node-postgres (produção)
// - DATABASE_URL ausente   → PGlite (PostgreSQL real embarcado, arquivo local)

export type Db = PgliteDatabase<typeof schema> | NodePgDatabase<typeof schema>;

const DATA_DIR = process.env.PGLITE_DATA_DIR ?? "./data/pglite";

// Registry global: o bundler do Next pode duplicar este módulo por chunk —
// o singleton precisa viver em globalThis para garantir uma única instância
// do PGlite por processo (duas instâncias no mesmo dataDir causam abort/corrupção).
const registry = globalThis as unknown as {
  __mdsDb?: Db;
  __mdsDbInit?: Promise<Db>;
  __mdsRaw?: { close(): Promise<void> };
};

async function initialize(): Promise<Db> {
  const databaseUrl = process.env.DATABASE_URL;

  // Garante o diretório de dados antes de abrir o PGlite
  if (!databaseUrl) {
    const { mkdir } = await import("node:fs/promises");
    const { resolve } = await import("node:path");
    await mkdir(resolve(DATA_DIR), { recursive: true });
    const storageDir = process.env.STORAGE_DIR ?? "./data/storage";
    await mkdir(resolve(storageDir), { recursive: true });
  }

  if (databaseUrl) {
    const pg = await import("pg");
    const pool = new pg.default.Pool({ connectionString: databaseUrl });
    const db = drizzlePg(pool, { schema });
    const check = await pool.query("SELECT to_regclass('public.companies') AS t");
    if (!check.rows[0]?.t) await db.execute(sql.raw(MIGRATION_SQL));
    return db;
  }

  const client = new PGlite(DATA_DIR);
  registry.__mdsRaw = client;
  await client.waitReady;
  const check = await client.query<{ t: string | null }>(
    "SELECT to_regclass('public.companies') AS t"
  );
  if (!check.rows[0]?.t) await client.exec(MIGRATION_SQL);
  const db = drizzlePglite(client, { schema });
  return db;
}

// Fecha a conexão (usado pelo instrumentation hook e pelo seed CLI, que
// rodam em processo separado do servidor — PGlite tem lock exclusivo por dir)
export async function closeDb(): Promise<void> {
  try {
    await registry.__mdsRaw?.close();
  } catch {
    // ignora
  }
  registry.__mdsDb = undefined;
  registry.__mdsDbInit = undefined;
  registry.__mdsRaw = undefined;
}

export function getDb(): Promise<Db> {
  if (registry.__mdsDb) return Promise.resolve(registry.__mdsDb);
  if (!registry.__mdsDbInit) {
    registry.__mdsDbInit = initialize().then((db) => {
      registry.__mdsDb = db;
      return db;
    });
  }
  return registry.__mdsDbInit;
}
