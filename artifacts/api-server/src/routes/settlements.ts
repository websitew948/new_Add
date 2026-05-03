import { Router } from "express";
import { db } from "@workspace/db";
import { driverSettlementsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { logActivity } from "./activity-logger";
import { sanitizeBody } from "./sanitize";

const TS = ["paidAt", "createdAt", "updatedAt"];
const router = Router();

function setNum() {
  const d = new Date();
  return `SET-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}-${Math.floor(Math.random()*99999).toString().padStart(5,"0")}`;
}

function fmt(r: Record<string, unknown>) {
  return {
    ...r,
    createdAt: r.createdAt instanceof Date ? (r.createdAt as Date).toISOString() : r.createdAt,
    updatedAt: r.updatedAt instanceof Date ? (r.updatedAt as Date).toISOString() : r.updatedAt,
    paidAt:    r.paidAt    instanceof Date ? (r.paidAt    as Date).toISOString() : r.paidAt,
    grossPay:          r.grossPay          ? Number(r.grossPay)          : 0,
    netPay:            r.netPay            ? Number(r.netPay)            : 0,
    fuelAdvance:       r.fuelAdvance       ? Number(r.fuelAdvance)       : 0,
    escrowDeduction:   r.escrowDeduction   ? Number(r.escrowDeduction)   : 0,
    insuranceDeduction:r.insuranceDeduction? Number(r.insuranceDeduction): 0,
    otherDeductions:   r.otherDeductions   ? Number(r.otherDeductions)   : 0,
    bonuses:           r.bonuses           ? Number(r.bonuses)           : 0,
    totalMiles:        r.totalMiles        ? Number(r.totalMiles)        : null,
    payRate:           r.payRate           ? Number(r.payRate)           : null,
  };
}

router.get("/", async (req, res) => {
  try {
    const driverId = req.query.driverId ? parseInt(String(req.query.driverId)) : null;
    const status   = req.query.status   ? String(req.query.status)   : null;
    const limit    = parseInt(String(req.query.limit || "50"));

    const conds: any[] = [];
    if (driverId) conds.push(eq(driverSettlementsTable.driverId, driverId));
    if (status)   conds.push(eq(driverSettlementsTable.status,   status));

    const where = conds.length ? and(...conds) : undefined;
    const rows  = where
      ? await db.select().from(driverSettlementsTable).where(where).orderBy(desc(driverSettlementsTable.createdAt)).limit(limit)
      : await db.select().from(driverSettlementsTable).orderBy(desc(driverSettlementsTable.createdAt)).limit(limit);

    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(driverSettlementsTable);
    return res.json({ data: rows.map(r => fmt(r as any)), total: Number(count) });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const settlementNumber = setNum();
    const gross    = Number(req.body.grossPay    || 0);
    const deduct   = Number(req.body.fuelAdvance || 0) + Number(req.body.escrowDeduction || 0) + Number(req.body.insuranceDeduction || 0) + Number(req.body.otherDeductions || 0);
    const bonuses  = Number(req.body.bonuses     || 0);
    const netPay   = (gross - deduct + bonuses).toFixed(2);
    const body     = sanitizeBody({ ...req.body, settlementNumber, netPay }, TS);
    const [s]      = await db.insert(driverSettlementsTable).values(body as any).returning();
    await logActivity("settlement_created", `Settlement ${settlementNumber} created for driver ${s.driverId}`, s.id, "settlement");
    return res.status(201).json(fmt(s as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const id   = parseInt(req.params.id);
    const body = sanitizeBody({ ...req.body, updatedAt: new Date() }, TS);
    const [s]  = await db.update(driverSettlementsTable).set(body as any).where(eq(driverSettlementsTable.id, id)).returning();
    if (!s) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(s as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(driverSettlementsTable).where(eq(driverSettlementsTable.id, parseInt(req.params.id)));
    return res.json({ success: true });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
