import { db } from "@/lib/db";
import { LIMITS, isAllowed, type Limit } from "@/lib/rate-rules";

export { LIMITS, isAllowed, type Limit };

/**
 * Count recent events for this key. If there is room, record a new one and return true.
 * The counter lives in the database, so it works across serverless instances.
 */
export async function hit(limit: Limit, who: string): Promise<boolean> {
  const key = `${limit.name}:${who}`;
  const since = new Date(Date.now() - limit.windowSeconds * 1000);
  const recent = await db.rateEvent.count({ where: { key, createdAt: { gt: since } } });
  if (!isAllowed(recent, limit.max)) return false;

  await db.rateEvent.create({ data: { key } });
  // Tidy up now and then, so the table does not grow without end.
  if (Math.random() < 0.02) {
    await db.rateEvent.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 60 * 60 * 1000) } } });
  }
  return true;
}

/** A device limit and the shared limit must both have room. */
export async function hitBoth(device: Limit, shared: Limit, deviceId: string): Promise<boolean> {
  return (await hit(device, deviceId)) && (await hit(shared, "all"));
}
