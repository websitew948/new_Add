import { Router } from "express";
import { db } from "@workspace/db";
import { vehiclesTable } from "@workspace/db";
import { eq, ilike, or, sql, and } from "drizzle-orm";
import { logActivity } from "./activity-logger";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page || "1"));
    const limit = parseInt(String(req.query.limit || "20"));
    const companyId = req.query.companyId ? parseInt(String(req.query.companyId)) : null;
    const status = String(req.query.status || "");
    const offset = (page - 1) * limit;

    const conditions = [];
    if (companyId) conditions.push(eq(vehiclesTable.companyId, companyId));
    if (status) conditions.push(eq(vehiclesTable.status, status));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const vehicles = whereClause
      ? await db.select().from(vehiclesTable).where(whereClause).limit(limit).offset(offset)
      : await db.select().from(vehiclesTable).limit(limit).offset(offset);
    const [{ count }] = whereClause
      ? await db.select({ count: sql<number>`count(*)` }).from(vehiclesTable).where(whereClause)
      : await db.select({ count: sql<number>`count(*)` }).from(vehiclesTable);

    const formatted = vehicles.map(v => ({ ...v, createdAt: v.createdAt.toISOString(), currentLat: v.currentLat ? Number(v.currentLat) : null, currentLng: v.currentLng ? Number(v.currentLng) : null }));
    return res.json({ data: formatted, total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [vehicle] = await db.insert(vehiclesTable).values(req.body).returning();
    await logActivity("vehicle_created", `Vehicle ${vehicle.year} ${vehicle.make} ${vehicle.model} added`, vehicle.id, "vehicle");
    return res.status(201).json({ ...vehicle, createdAt: vehicle.createdAt.toISOString(), currentLat: vehicle.currentLat ? Number(vehicle.currentLat) : null, currentLng: vehicle.currentLng ? Number(vehicle.currentLng) : null });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [vehicle] = await db.select().from(vehiclesTable).where(eq(vehiclesTable.id, id)).limit(1);
    if (!vehicle) return res.status(404).json({ error: "Not found" });
    return res.json({ ...vehicle, createdAt: vehicle.createdAt.toISOString(), currentLat: vehicle.currentLat ? Number(vehicle.currentLat) : null, currentLng: vehicle.currentLng ? Number(vehicle.currentLng) : null });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [vehicle] = await db.update(vehiclesTable).set(req.body).where(eq(vehiclesTable.id, id)).returning();
    if (!vehicle) return res.status(404).json({ error: "Not found" });
    return res.json({ ...vehicle, createdAt: vehicle.createdAt.toISOString(), currentLat: vehicle.currentLat ? Number(vehicle.currentLat) : null, currentLng: vehicle.currentLng ? Number(vehicle.currentLng) : null });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(vehiclesTable).where(eq(vehiclesTable.id, id));
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
