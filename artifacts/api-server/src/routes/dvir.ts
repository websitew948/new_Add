import { Router } from "express";
import { db } from "@workspace/db";
import { dvirReportsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { logActivity } from "./activity-logger";
import { sanitizeBody } from "./sanitize";

const DATE_FIELDS = ["createdAt", "updatedAt"];
const router = Router();

function genReport() {
  const d = new Date();
  return `DVIR-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}-${Math.floor(Math.random()*99999).toString().padStart(5,"0")}`;
}

function fmt(r: Record<string, unknown>) {
  return {
    ...r,
    createdAt: r.createdAt instanceof Date ? (r.createdAt as Date).toISOString() : r.createdAt,
    updatedAt: r.updatedAt instanceof Date ? (r.updatedAt as Date).toISOString() : r.updatedAt,
    odometer:  r.odometer  ? Number(r.odometer) : null,
  };
}

router.get("/", async (req, res) => {
  try {
    const vehicleId = req.query.vehicleId ? parseInt(String(req.query.vehicleId)) : null;
    const driverId  = req.query.driverId  ? parseInt(String(req.query.driverId))  : null;
    const status    = req.query.status    ? String(req.query.status)    : null;
    const limit     = parseInt(String(req.query.limit || "50"));

    const conds: any[] = [];
    if (vehicleId) conds.push(eq(dvirReportsTable.vehicleId, vehicleId));
    if (driverId)  conds.push(eq(dvirReportsTable.driverId,  driverId));
    if (status)    conds.push(eq(dvirReportsTable.status,    status));

    const where   = conds.length ? and(...conds) : undefined;
    const reports = where
      ? await db.select().from(dvirReportsTable).where(where).orderBy(desc(dvirReportsTable.createdAt)).limit(limit)
      : await db.select().from(dvirReportsTable).orderBy(desc(dvirReportsTable.createdAt)).limit(limit);

    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(dvirReportsTable);
    return res.json({ data: reports.map(r => fmt(r as any)), total: Number(count) });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const reportNumber = genReport();
    const body = sanitizeBody({ ...req.body, reportNumber }, DATE_FIELDS);
    const [report] = await db.insert(dvirReportsTable).values(body as any).returning();
    await logActivity("dvir_submitted", `DVIR ${reportNumber} — ${report.defectFound ? "DEFECT FOUND" : "satisfactory"}`, report.id, "dvir");
    return res.status(201).json(fmt(report as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const id   = parseInt(req.params.id);
    const body = sanitizeBody({ ...req.body, updatedAt: new Date() }, DATE_FIELDS);
    const [report] = await db.update(dvirReportsTable).set(body as any).where(eq(dvirReportsTable.id, id)).returning();
    if (!report) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(report as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(dvirReportsTable).where(eq(dvirReportsTable.id, parseInt(req.params.id)));
    return res.json({ success: true });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
