import { Router } from "express";
import { db } from "@workspace/db";
import { driversTable } from "@workspace/db";
import { eq, ilike, or, sql, and } from "drizzle-orm";
import { logActivity } from "./activity-logger";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page || "1"));
    const limit = parseInt(String(req.query.limit || "20"));
    const search = String(req.query.search || "");
    const companyId = req.query.companyId ? parseInt(String(req.query.companyId)) : null;
    const status = String(req.query.status || "");
    const offset = (page - 1) * limit;

    const conditions = [];
    if (search) conditions.push(or(ilike(driversTable.firstName, `%${search}%`), ilike(driversTable.lastName, `%${search}%`), ilike(driversTable.phone, `%${search}%`)));
    if (companyId) conditions.push(eq(driversTable.companyId, companyId));
    if (status) conditions.push(eq(driversTable.status, status));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const drivers = whereClause
      ? await db.select().from(driversTable).where(whereClause).limit(limit).offset(offset)
      : await db.select().from(driversTable).limit(limit).offset(offset);
    const [{ count }] = whereClause
      ? await db.select({ count: sql<number>`count(*)` }).from(driversTable).where(whereClause)
      : await db.select({ count: sql<number>`count(*)` }).from(driversTable);

    const formatted = drivers.map(d => ({ ...d, createdAt: d.createdAt.toISOString() }));
    return res.json({ data: formatted, total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [driver] = await db.insert(driversTable).values({
      ...req.body,
      hasFaceId: req.body.hasFaceId ?? false,
      hasFingerprint: req.body.hasFingerprint ?? false,
      hazmatCertified: req.body.hazmatCertified ?? false,
      twicCard: req.body.twicCard ?? false,
    }).returning();
    await logActivity("driver_created", `Driver ${driver.firstName} ${driver.lastName} created`, driver.id, "driver");
    return res.status(201).json({ ...driver, createdAt: driver.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [driver] = await db.select().from(driversTable).where(eq(driversTable.id, id)).limit(1);
    if (!driver) return res.status(404).json({ error: "Not found" });
    return res.json({ ...driver, createdAt: driver.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [driver] = await db.update(driversTable).set(req.body).where(eq(driversTable.id, id)).returning();
    if (!driver) return res.status(404).json({ error: "Not found" });
    return res.json({ ...driver, createdAt: driver.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(driversTable).where(eq(driversTable.id, id));
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/biometrics", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { hasFaceId, hasFingerprint, faceIdData, fingerprintData } = req.body;
    const updates: Record<string, unknown> = {};
    if (hasFaceId != null) updates.hasFaceId = hasFaceId;
    if (hasFingerprint != null) updates.hasFingerprint = hasFingerprint;
    if (faceIdData != null) updates.faceIdData = faceIdData;
    if (fingerprintData != null) updates.fingerprintData = fingerprintData;
    const [driver] = await db.update(driversTable).set(updates).where(eq(driversTable.id, id)).returning();
    if (!driver) return res.status(404).json({ error: "Not found" });
    await logActivity("biometrics_updated", `Driver ${driver.firstName} biometrics updated`, id, "driver");
    return res.json({ ...driver, createdAt: driver.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
