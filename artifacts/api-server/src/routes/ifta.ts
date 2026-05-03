import { Router } from "express";
import { db } from "@workspace/db";
import { iftaMileageTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";

const router = Router();

function fmt(r: Record<string, unknown>) {
  return {
    ...r,
    createdAt: r.createdAt instanceof Date ? (r.createdAt as Date).toISOString() : r.createdAt,
    totalMiles: r.totalMiles ? Number(r.totalMiles) : 0,
    taxableMiles: r.taxableMiles ? Number(r.taxableMiles) : 0,
    taxPaidGallons: r.taxPaidGallons ? Number(r.taxPaidGallons) : 0,
    taxRate: r.taxRate ? Number(r.taxRate) : null,
    taxDue: r.taxDue ? Number(r.taxDue) : 0,
    fuelPurchasedGallons: r.fuelPurchasedGallons ? Number(r.fuelPurchasedGallons) : 0,
    fuelCost: r.fuelCost ? Number(r.fuelCost) : 0,
  };
}

router.get("/", async (req, res) => {
  try {
    const vehicleId = req.query.vehicleId ? parseInt(String(req.query.vehicleId)) : null;
    const quarter = req.query.quarter ? parseInt(String(req.query.quarter)) : null;
    const year = req.query.year ? parseInt(String(req.query.year)) : null;

    const conditions = [];
    if (vehicleId) conditions.push(eq(iftaMileageTable.vehicleId, vehicleId));
    if (quarter) conditions.push(eq(iftaMileageTable.quarter, quarter));
    if (year) conditions.push(eq(iftaMileageTable.year, year));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const records = whereClause
      ? await db.select().from(iftaMileageTable).where(whereClause).orderBy(iftaMileageTable.state)
      : await db.select().from(iftaMileageTable).orderBy(iftaMileageTable.state);

    const totalMiles = records.reduce((sum, r) => sum + Number(r.totalMiles || 0), 0);
    const totalTaxDue = records.reduce((sum, r) => sum + Number(r.taxDue || 0), 0);
    const totalFuel = records.reduce((sum, r) => sum + Number(r.fuelPurchasedGallons || 0), 0);

    return res.json({ data: records.map(r => fmt(r as unknown as Record<string, unknown>)), summary: { totalMiles, totalTaxDue, totalFuel, states: records.length } });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [record] = await db.insert(iftaMileageTable).values(req.body).returning();
    return res.status(201).json(fmt(record as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [record] = await db.update(iftaMileageTable).set({ ...req.body, updatedAt: new Date() }).where(eq(iftaMileageTable.id, id)).returning();
    if (!record) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(record as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(iftaMileageTable).where(eq(iftaMileageTable.id, parseInt(req.params.id)));
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
