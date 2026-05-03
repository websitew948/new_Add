import { Router } from "express";
import { db } from "@workspace/db";
import { fuelTransactionsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";

const router = Router();

function fmt(r: Record<string, unknown>) {
  return {
    ...r,
    createdAt: r.createdAt instanceof Date ? (r.createdAt as Date).toISOString() : r.createdAt,
    updatedAt: r.updatedAt instanceof Date ? (r.updatedAt as Date).toISOString() : r.updatedAt,
    gallons: r.gallons ? Number(r.gallons) : 0,
    pricePerGallon: r.pricePerGallon ? Number(r.pricePerGallon) : 0,
    totalAmount: r.totalAmount ? Number(r.totalAmount) : 0,
  };
}

router.get("/", async (req, res) => {
  try {
    const vehicleId = req.query.vehicleId ? parseInt(String(req.query.vehicleId)) : null;
    const driverId = req.query.driverId ? parseInt(String(req.query.driverId)) : null;
    const state = req.query.state ? String(req.query.state) : null;
    const limit = parseInt(String(req.query.limit || "50"));

    const conditions = [];
    if (vehicleId) conditions.push(eq(fuelTransactionsTable.vehicleId, vehicleId));
    if (driverId) conditions.push(eq(fuelTransactionsTable.driverId, driverId));
    if (state) conditions.push(eq(fuelTransactionsTable.state, state));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const records = whereClause
      ? await db.select().from(fuelTransactionsTable).where(whereClause).orderBy(desc(fuelTransactionsTable.transactionDate)).limit(limit)
      : await db.select().from(fuelTransactionsTable).orderBy(desc(fuelTransactionsTable.transactionDate)).limit(limit);

    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(fuelTransactionsTable);
    const totalGallons = records.reduce((s, r) => s + Number(r.gallons || 0), 0);
    const totalSpend = records.reduce((s, r) => s + Number(r.totalAmount || 0), 0);

    return res.json({ data: records.map(r => fmt(r as unknown as Record<string, unknown>)), total: Number(count), totalGallons, totalSpend });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [record] = await db.insert(fuelTransactionsTable).values(req.body).returning();
    return res.status(201).json(fmt(record as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [record] = await db.update(fuelTransactionsTable).set({ ...req.body, updatedAt: new Date() }).where(eq(fuelTransactionsTable.id, id)).returning();
    if (!record) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(record as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(fuelTransactionsTable).where(eq(fuelTransactionsTable.id, parseInt(req.params.id)));
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
