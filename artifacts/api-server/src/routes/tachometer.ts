import { Router } from "express";
import { db } from "@workspace/db";
import { tachometerReadingsTable } from "@workspace/db";
import { eq, sql, and, desc } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page || "1"));
    const limit = parseInt(String(req.query.limit || "20"));
    const vehicleId = req.query.vehicleId ? parseInt(String(req.query.vehicleId)) : null;
    const driverId = req.query.driverId ? parseInt(String(req.query.driverId)) : null;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (vehicleId) conditions.push(eq(tachometerReadingsTable.vehicleId, vehicleId));
    if (driverId) conditions.push(eq(tachometerReadingsTable.driverId, driverId));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const readings = whereClause
      ? await db.select().from(tachometerReadingsTable).where(whereClause).limit(limit).offset(offset).orderBy(desc(tachometerReadingsTable.recordedAt))
      : await db.select().from(tachometerReadingsTable).limit(limit).offset(offset).orderBy(desc(tachometerReadingsTable.recordedAt));
    const [{ count }] = whereClause
      ? await db.select({ count: sql<number>`count(*)` }).from(tachometerReadingsTable).where(whereClause)
      : await db.select({ count: sql<number>`count(*)` }).from(tachometerReadingsTable);

    const formatted = readings.map(r => ({
      ...r,
      odometer: Number(r.odometer),
      engineHours: r.engineHours ? Number(r.engineHours) : null,
      fuelLevel: r.fuelLevel ? Number(r.fuelLevel) : null,
      speed: r.speed ? Number(r.speed) : null,
      rpm: r.rpm ? Number(r.rpm) : null,
      engineTemp: r.engineTemp ? Number(r.engineTemp) : null,
      recordedAt: r.recordedAt.toISOString(),
    }));
    return res.json({ data: formatted, total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = req.body;
    if (!body.vehicleId) return res.status(400).json({ error: "vehicleId is required" });
    const [reading] = await db.insert(tachometerReadingsTable).values({
      vehicleId: Number(body.vehicleId),
      driverId: body.driverId ? Number(body.driverId) : null,
      loadId: body.loadId ? Number(body.loadId) : null,
      odometer: body.odometer != null ? String(Number(body.odometer)) : "0",
      engineHours: body.engineHours != null ? String(Number(body.engineHours)) : null,
      fuelLevel: body.fuelLevel != null ? String(Number(body.fuelLevel)) : null,
      speed: body.speed != null ? String(Number(body.speed)) : null,
      rpm: body.rpm != null ? String(Number(body.rpm)) : null,
      engineTemp: body.engineTemp != null ? String(Number(body.engineTemp)) : null,
    }).returning();
    return res.status(201).json({
      ...reading,
      odometer: Number(reading.odometer),
      engineHours: reading.engineHours ? Number(reading.engineHours) : null,
      fuelLevel: reading.fuelLevel ? Number(reading.fuelLevel) : null,
      speed: reading.speed ? Number(reading.speed) : null,
      rpm: reading.rpm ? Number(reading.rpm) : null,
      engineTemp: reading.engineTemp ? Number(reading.engineTemp) : null,
      recordedAt: reading.recordedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/vehicle/:vehicleId/summary", async (req, res) => {
  try {
    const vehicleId = parseInt(req.params.vehicleId);
    const [stats] = await db.select({
      totalMiles: sql<number>`COALESCE(MAX(CAST(${tachometerReadingsTable.odometer} AS FLOAT)) - MIN(CAST(${tachometerReadingsTable.odometer} AS FLOAT)), 0)`,
      avgSpeed: sql<number>`COALESCE(AVG(CAST(${tachometerReadingsTable.speed} AS FLOAT)), 0)`,
      avgFuelLevel: sql<number>`COALESCE(AVG(CAST(${tachometerReadingsTable.fuelLevel} AS FLOAT)), 0)`,
      engineHoursTotal: sql<number>`COALESCE(MAX(CAST(${tachometerReadingsTable.engineHours} AS FLOAT)), 0)`,
      lastReading: sql<string>`MAX(${tachometerReadingsTable.recordedAt})::text`,
    }).from(tachometerReadingsTable).where(eq(tachometerReadingsTable.vehicleId, vehicleId));

    return res.json({
      vehicleId,
      totalMiles: Number(stats?.totalMiles || 0),
      avgSpeed: Number(stats?.avgSpeed || 0),
      avgFuelLevel: Number(stats?.avgFuelLevel || 0),
      engineHoursTotal: Number(stats?.engineHoursTotal || 0),
      lastReading: stats?.lastReading || new Date().toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
