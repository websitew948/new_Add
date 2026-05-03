import { db } from "@workspace/db";
import { activityTable } from "@workspace/db";

export async function logActivity(
  type: string,
  description: string,
  entityId?: number,
  entityType?: string,
  userId?: number
) {
  try {
    await db.insert(activityTable).values({ type, description, entityId, entityType, userId });
  } catch {
    // Non-critical — don't crash on activity log failure
  }
}
