import { Router } from "express";
import { db } from "@workspace/db";
import { trackingEventsTable, vehiclesTable, driversTable, loadsTable } from "@workspace/db";
import { eq, desc, gte, sql } from "drizzle-orm";

const router = Router();

router.post("/update", async (req, res) => {
  try {
    const { vehicleId, driverId, latitude, longitude, speed, heading, altitude, accuracy } = req.body;

    const [event] = await db.insert(trackingEventsTable).values({
      vehicleId,
      driverId: driverId || null,
      latitude: String(latitude),
      longitude: String(longitude),
      speed: speed ? String(speed) : null,
      heading: heading ? String(heading) : null,
      altitude: altitude ? String(altitude) : null,
      accuracy: accuracy ? String(accuracy) : null,
    }).returning();

    await db.update(vehiclesTable).set({
      currentLat: String(latitude),
      currentLng: String(longitude),
      lastLocationUpdate: new Date(),
    }).where(eq(vehiclesTable.id, vehicleId));

    return res.json({
      ...event,
      latitude: Number(event.latitude),
      longitude: Number(event.longitude),
      speed: event.speed ? Number(event.speed) : null,
      heading: event.heading ? Number(event.heading) : null,
      altitude: event.altitude ? Number(event.altitude) : null,
      accuracy: event.accuracy ? Number(event.accuracy) : null,
      timestamp: event.timestamp.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/vehicles", async (req, res) => {
  try {
    const vehicles = await db.select().from(vehiclesTable).where(sql`${vehiclesTable.currentLat} IS NOT NULL`);
    const result = await Promise.all(vehicles.map(async (v) => {
      let driverName = null;
      if (v.driverId) {
        const [driver] = await db.select().from(driversTable).where(eq(driversTable.id, v.driverId)).limit(1);
        if (driver) driverName = `${driver.firstName} ${driver.lastName}`;
      }
      return {
        vehicleId: v.id,
        driverId: v.driverId,
        vehicleName: `${v.year} ${v.make} ${v.model}`,
        driverName,
        latitude: Number(v.currentLat),
        longitude: Number(v.currentLng),
        speed: null,
        heading: null,
        status: v.status,
        updatedAt: v.lastLocationUpdate?.toISOString() || new Date().toISOString(),
      };
    }));
    return res.json(result);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/vehicle/:vehicleId", async (req, res) => {
  try {
    const vehicleId = parseInt(req.params.vehicleId);
    const [vehicle] = await db.select().from(vehiclesTable).where(eq(vehiclesTable.id, vehicleId)).limit(1);
    if (!vehicle) return res.status(404).json({ error: "Not found" });
    let driverName = null;
    if (vehicle.driverId) {
      const [driver] = await db.select().from(driversTable).where(eq(driversTable.id, vehicle.driverId)).limit(1);
      if (driver) driverName = `${driver.firstName} ${driver.lastName}`;
    }
    return res.json({
      vehicleId: vehicle.id,
      driverId: vehicle.driverId,
      vehicleName: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      driverName,
      latitude: Number(vehicle.currentLat),
      longitude: Number(vehicle.currentLng),
      speed: null,
      heading: null,
      status: vehicle.status,
      updatedAt: vehicle.lastLocationUpdate?.toISOString() || new Date().toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/vehicle/:vehicleId/history", async (req, res) => {
  try {
    const vehicleId = parseInt(req.params.vehicleId);
    const hours = parseInt(String(req.query.hours || "24"));
    const since = new Date(Date.now() - hours * 3600000);

    const events = await db.select().from(trackingEventsTable)
      .where(sql`${trackingEventsTable.vehicleId} = ${vehicleId} AND ${trackingEventsTable.timestamp} >= ${since}`)
      .orderBy(desc(trackingEventsTable.timestamp))
      .limit(1000);

    return res.json(events.map(e => ({
      ...e,
      latitude: Number(e.latitude),
      longitude: Number(e.longitude),
      speed: e.speed ? Number(e.speed) : null,
      heading: e.heading ? Number(e.heading) : null,
      altitude: e.altitude ? Number(e.altitude) : null,
      accuracy: e.accuracy ? Number(e.accuracy) : null,
      timestamp: e.timestamp.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/phone/:phone", async (req, res) => {
  try {
    const phone = decodeURIComponent(req.params.phone);
    const [driver] = await db.select().from(driversTable).where(eq(driversTable.phone, phone)).limit(1);

    if (!driver) return res.json({ found: false });

    // Find vehicle assigned to this driver
    const vehicles = await db.select().from(vehiclesTable).where(eq(vehiclesTable.driverId, driver.id)).limit(1);
    const vehicle = vehicles[0] || null;

    // Find active load for this driver
    const loads = await db.select().from(loadsTable)
      .where(sql`${loadsTable.driverId} = ${driver.id} AND ${loadsTable.status} IN ('assigned', 'in_transit')`)
      .limit(1);
    const activeLoad = loads[0] || null;

    let location = null;
    if (vehicle && vehicle.currentLat) {
      let driverName = `${driver.firstName} ${driver.lastName}`;
      location = {
        vehicleId: vehicle.id,
        driverId: driver.id,
        vehicleName: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
        driverName,
        latitude: Number(vehicle.currentLat),
        longitude: Number(vehicle.currentLng),
        speed: null,
        heading: null,
        status: vehicle.status,
        updatedAt: vehicle.lastLocationUpdate?.toISOString() || new Date().toISOString(),
      };
    }

    return res.json({
      found: true,
      driver: { ...driver, createdAt: driver.createdAt.toISOString() },
      vehicle: vehicle ? { ...vehicle, createdAt: vehicle.createdAt.toISOString(), currentLat: vehicle.currentLat ? Number(vehicle.currentLat) : null, currentLng: vehicle.currentLng ? Number(vehicle.currentLng) : null } : null,
      location,
      activeLoad: activeLoad ? { ...activeLoad, createdAt: activeLoad.createdAt.toISOString(), weight: activeLoad.weight ? Number(activeLoad.weight) : null, rate: activeLoad.rate ? Number(activeLoad.rate) : null, miles: activeLoad.miles ? Number(activeLoad.miles) : null } : null,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
