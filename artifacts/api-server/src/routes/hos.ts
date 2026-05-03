import { Router } from "express";
import { db } from "@workspace/db";
import { hosLogsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { logActivity } from "./activity-logger";
import { sanitizeBody } from "./sanitize";

const DATE_FIELDS = ["createdAt", "updatedAt"];
const router = Router();

function fmt(h: Record<string, unknown>) {
  return {
    ...h,
    createdAt: h.createdAt instanceof Date ? (h.createdAt as Date).toISOString() : h.createdAt,
    updatedAt: h.updatedAt instanceof Date ? (h.updatedAt as Date).toISOString() : h.updatedAt,
    drivingMinutes:          h.drivingMinutes          ? Number(h.drivingMinutes)          : 0,
    onDutyMinutes:           h.onDutyMinutes           ? Number(h.onDutyMinutes)           : 0,
    offDutyMinutes:          h.offDutyMinutes          ? Number(h.offDutyMinutes)           : 0,
    sleeperMinutes:          h.sleeperMinutes          ? Number(h.sleeperMinutes)           : 0,
    remainingDrivingMinutes: h.remainingDrivingMinutes ? Number(h.remainingDrivingMinutes) : null,
    remainingOnDutyMinutes:  h.remainingOnDutyMinutes  ? Number(h.remainingOnDutyMinutes)  : null,
  };
}

router.get("/", async (req, res) => {
  try {
    const driverId = req.query.driverId ? parseInt(String(req.query.driverId)) : null;
    const status   = req.query.status   ? String(req.query.status)   : null;
    const limit    = parseInt(String(req.query.limit || "100"));

    const conds: any[] = [];
    if (driverId) conds.push(eq(hosLogsTable.driverId, driverId));
    if (status)   conds.push(eq(hosLogsTable.status,   status));

    const where = conds.length ? and(...conds) : undefined;
    const logs  = where
      ? await db.select().from(hosLogsTable).where(where).orderBy(desc(hosLogsTable.createdAt)).limit(limit)
      : await db.select().from(hosLogsTable).orderBy(desc(hosLogsTable.createdAt)).limit(limit);

    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(hosLogsTable);
    return res.json({ data: logs.map(l => fmt(l as any)), total: Number(count) });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/summary", async (req, res) => {
  try {
    const [{ total }]      = await db.select({ total: sql<number>`count(*)` }).from(hosLogsTable);
    const [{ driving }]    = await db.select({ driving: sql<number>`count(*)` }).from(hosLogsTable).where(eq(hosLogsTable.status, "driving"));
    const [{ onDuty }]     = await db.select({ onDuty: sql<number>`count(*)` }).from(hosLogsTable).where(eq(hosLogsTable.status, "on_duty"));
    const [{ violations }] = await db.select({ violations: sql<number>`count(*)` }).from(hosLogsTable).where(eq(hosLogsTable.hasViolation, true));
    return res.json({ totalLogs: Number(total), currentlyDriving: Number(driving), currentlyOnDuty: Number(onDuty), violations: Number(violations) });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const body = sanitizeBody(req.body, DATE_FIELDS);
    const [log] = await db.insert(hosLogsTable).values(body as any).returning();
    if (log.hasViolation) await logActivity("hos_violation", `HOS violation detected for driver ${log.driverId} on ${log.logDate}`, log.id, "hos");
    return res.status(201).json(fmt(log as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const id   = parseInt(req.params.id);
    const body = sanitizeBody({ ...req.body, updatedAt: new Date() }, DATE_FIELDS);
    const [log] = await db.update(hosLogsTable).set(body as any).where(eq(hosLogsTable.id, id)).returning();
    if (!log) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(log as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(hosLogsTable).where(eq(hosLogsTable.id, parseInt(req.params.id)));
    return res.json({ success: true });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
