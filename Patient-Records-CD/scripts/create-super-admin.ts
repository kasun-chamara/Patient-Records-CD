// Run locally — this is never deployed. It generates an INSERT statement for the
// one and only super_admin account, hashed the same way the app hashes everything else.
//
// Usage:
//   npx tsx scripts/create-super-admin.ts j.doe "a-strong-password"
//
// Then either pipe the output into a file and run it:
//   npx tsx scripts/create-super-admin.ts j.doe "a-strong-password" > super-admin.sql
//   npx wrangler d1 execute clinic-db --remote --file=./super-admin.sql
//
// ...or paste the printed statement straight into:
//   npx wrangler d1 execute clinic-db --remote --command="<paste here>"

import { randomUUID } from "node:crypto";
import { hashPassword } from "../lib/auth/password";

function escapeSqlString(value: string): string {
  return value.replace(/'/g, "''");
}

async function main() {
  const [username, password] = process.argv.slice(2);

  if (!username || !password) {
    console.error("Usage: npx tsx scripts/create-super-admin.ts <username> <password>");
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  const id = randomUUID();
  const passwordHash = await hashPassword(password);
  const createdAt = new Date().toISOString();
  const normalizedUsername = escapeSqlString(username.trim().toLowerCase());

  const sql = `INSERT INTO users (id, username, password_hash, role, created_at) VALUES ('${id}', '${normalizedUsername}', '${passwordHash}', 'super_admin', '${createdAt}');`;

  console.log(sql);
}

main();