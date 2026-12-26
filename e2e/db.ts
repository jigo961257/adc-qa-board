import { Client } from "pg";
import { testDatabaseUrl } from "./env";

/** Read rows straight from the test database, to check what the app really stored. */
export async function sql<T extends Record<string, unknown>>(text: string): Promise<T[]> {
  const client = new Client({ connectionString: testDatabaseUrl });
  await client.connect();
  try {
    return (await client.query(text)).rows as T[];
  } finally {
    await client.end();
  }
}
