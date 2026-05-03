import { Router } from "express";
import { db } from "@workspace/db";
import { loadsTable } from "@workspace/db";
import { eq, ilike, or, sql, and } from "drizzle-orm";
import { logActivity } from "./activity-logger";

const router = Router();

function generateLoadNumber() {
  const date = new Date();
  const prefix = `FL${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}`;
  const suffix = Math.floor(Math.random() * 99999).toString().padStart(5, "0");
  return `${prefix}-${suffix}`;
}

function formatLoad(load: Record<string, unknown>) {
  return {
    ...load,
    createdAt: load.createdAt instanceof Date ? load.createdAt.toISOString() : load.createdAt,
    weight: load.weight ? Number(load.weight) : null,
    rate: load.rate ? Number(load.rate) : null,
    miles: load.miles ? Number(load.miles) : null,
  };
}

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page || "1"));
    const limit = parseInt(String(req.query.limit || "20"));
    const status = String(req.query.status || "");
    const driverId = req.query.driverId ? parseInt(String(req.query.driverId)) : null;
    const vehicleId = req.query.vehicleId ? parseInt(String(req.query.vehicleId)) : null;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (status) conditions.push(eq(loadsTable.status, status));
    if (driverId) conditions.push(eq(loadsTable.driverId, driverId));
    if (vehicleId) conditions.push(eq(loadsTable.vehicleId, vehicleId));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const loads = whereClause
      ? await db.select().from(loadsTable).where(whereClause).limit(limit).offset(offset).orderBy(loadsTable.createdAt)
      : await db.select().from(loadsTable).limit(limit).offset(offset).orderBy(loadsTable.createdAt);
    const [{ count }] = whereClause
      ? await db.select({ count: sql<number>`count(*)` }).from(loadsTable).where(whereClause)
      : await db.select({ count: sql<number>`count(*)` }).from(loadsTable);

    return res.json({ data: loads.map(formatLoad), total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const loadNumber = generateLoadNumber();
    const [load] = await db.insert(loadsTable).values({ ...req.body, loadNumber, status: "pending" }).returning();
    await logActivity("load_created", `Load ${loadNumber} created: ${load.originCity} → ${load.destinationCity}`, load.id, "load");
    return res.status(201).json(formatLoad(load as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [load] = await db.select().from(loadsTable).where(eq(loadsTable.id, id)).limit(1);
    if (!load) return res.status(404).json({ error: "Not found" });
    return res.json(formatLoad(load as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [load] = await db.update(loadsTable).set(req.body).where(eq(loadsTable.id, id)).returning();
    if (!load) return res.status(404).json({ error: "Not found" });
    return res.json(formatLoad(load as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(loadsTable).where(eq(loadsTable.id, id));
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/assign", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { driverId, vehicleId, trailerId } = req.body;
    const [load] = await db.update(loadsTable).set({ driverId, vehicleId, trailerId: trailerId || null, status: "assigned" }).where(eq(loadsTable.id, id)).returning();
    if (!load) return res.status(404).json({ error: "Not found" });
    await logActivity("load_assigned", `Load ${load.loadNumber} assigned to driver ${driverId}`, id, "load");
    return res.json(formatLoad(load as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
