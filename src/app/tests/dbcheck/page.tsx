import { db } from "../../../db/db";
import { users, taRequests, courseOfferings } from "../../../db/schema";
import { sql, count } from "drizzle-orm";

/* ── tiny helpers ─────────────────────────────────────────────────────── */

async function ping() {
  await db.execute(sql`SELECT 1`);
}

async function serverInfo() {
  const {
    rows: [row],
  } = await db.execute(sql`
    SELECT version()                       AS version,
           current_database()              AS db,
           current_setting('search_path')  AS search_path;
  `);
  return row as { version: string; db: string; search_path: string };
}

async function tableCount(table: unknown) {
  const [{ n }] = await db.select({ n: count() }).from(table as any);
  return Number(n);
}

/* ── page component (server) ──────────────────────────────────────────── */

export default async function DbCheckPage() {
  await ping(); // throws if no connection

  const [meta, userCnt, reqCnt, offCnt] = await Promise.all([
    serverInfo(),
    tableCount(users),
    tableCount(taRequests),
    tableCount(courseOfferings),
  ]);

  return (
    <main className="mx-auto max-w-xl p-6 space-y-6">
      <h1 className="text-3xl font-bold">🩺 Database Health</h1>

      {/* server meta */}
      <section className="border rounded-lg p-4">
        <h2 className="font-semibold">Server</h2>
        <ul className="list-disc pl-6">
          <li>
            <strong>Version:</strong> {meta.version}
          </li>
          <li>
            <strong>Database:</strong> {meta.db}
          </li>
          <li>
            <strong>Search&nbsp;Path:</strong> {meta.search_path}
          </li>
        </ul>
      </section>

      {/* row counts */}
      <section className="border rounded-lg p-4">
        <h2 className="font-semibold">Row Counts</h2>
        <ul className="list-disc pl-6">
          <li>
            <code>users</code> → {userCnt}
          </li>
          <li>
            <code>ta_requests</code> → {reqCnt}
          </li>
          <li>
            <code>course_offerings</code> → {offCnt}
          </li>
        </ul>
      </section>

      <p className="text-sm text-green-600">
        ✅ Connection &amp;&nbsp;schema look good
      </p>
    </main>
  );
}
