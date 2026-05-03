import { Router } from "express";
import { db } from "@workspace/db";
import { companiesTable, driversTable, vehiclesTable } from "@workspace/db";
import { eq, ilike, sql } from "drizzle-orm";
import { logActivity } from "./activity-logger";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page || "1"));
    const limit = parseInt(String(req.query.limit || "20"));
    const search = String(req.query.search || "");
    const offset = (page - 1) * limit;

    const companies = await db.select().from(companiesTable).limit(limit).offset(offset);
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(companiesTable);

    const enriched = await Promise.all(companies.map(async (c) => {
      const [{ driverCount }] = await db.select({ driverCount: sql<number>`count(*)` }).from(driversTable).where(eq(driversTable.companyId, c.id));
      const [{ vehicleCount }] = await db.select({ vehicleCount: sql<number>`count(*)` }).from(vehiclesTable).where(eq(vehiclesTable.companyId, c.id));
      return { ...c, totalDrivers: Number(driverCount), totalVehicles: Number(vehicleCount), createdAt: c.createdAt.toISOString() };
    }));

    return res.json({ data: enriched, total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [company] = await db.insert(companiesTable).values(req.body).returning();
    await logActivity("company_created", `Company ${company.name} created`, company.id, "company");
    return res.status(201).json({ ...company, totalDrivers: 0, totalVehicles: 0, createdAt: company.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, id)).limit(1);
    if (!company) return res.status(404).json({ error: "Not found" });
    const [{ driverCount }] = await db.select({ driverCount: sql<number>`count(*)` }).from(driversTable).where(eq(driversTable.companyId, id));
    const [{ vehicleCount }] = await db.select({ vehicleCount: sql<number>`count(*)` }).from(vehiclesTable).where(eq(vehiclesTable.companyId, id));
    return res.json({ ...company, totalDrivers: Number(driverCount), totalVehicles: Number(vehicleCount), createdAt: company.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [company] = await db.update(companiesTable).set(req.body).where(eq(companiesTable.id, id)).returning();
    if (!company) return res.status(404).json({ error: "Not found" });
    return res.json({ ...company, totalDrivers: 0, totalVehicles: 0, createdAt: company.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(companiesTable).where(eq(companiesTable.id, id));
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
