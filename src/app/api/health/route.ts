import { connection } from "next/server";
import { db } from "@/lib/db";

// For uptime monitors and for the deploy check. Never cached.
export async function GET() {
  await connection(); // run at request time, never at build time
  const headers = { "Cache-Control": "no-store" };
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ ok: true, db: true }, { headers });
  } catch {
    return Response.json({ ok: false, db: false }, { status: 503, headers });
  }
}
