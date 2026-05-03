import { Router } from "express";
import { db } from "@workspace/db";
import { trailersTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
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
    if (companyId) conditions.push(eq(trailersTable.companyId, companyId));
    if (status) conditions.push(eq(trailersTable.status, status));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const trailers = whereClause
      ? await db.select().from(trailersTable).where(whereClause).limit(limit).offset(offset)
      : await db.select().from(trailersTable).limit(limit).offset(offset);
    const [{ count }] = whereClause
      ? await db.select({ count: sql<number>`count(*)` }).from(trailersTable).where(whereClause)
      : await db.select({ count: sql<number>`count(*)` }).from(trailersTable);

    const formatted = trailers.map(t => ({ ...t, createdAt: t.createdAt.toISOString() }));
    return res.json({ data: formatted, total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [trailer] = await db.insert(trailersTable).values(req.body).returning();
    await logActivity("trailer_created", `Trailer ${trailer.trailerNumber} added`, trailer.id, "trailer");
    return res.status(201).json({ ...trailer, createdAt: trailer.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [trailer] = await db.select().from(trailersTable).where(eq(trailersTable.id, id)).limit(1);
    if (!trailer) return res.status(404).json({ error: "Not found" });
    return res.json({ ...trailer, createdAt: trailer.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [trailer] = await db.update(trailersTable).set(req.body).where(eq(trailersTable.id, id)).returning();
    if (!trailer) return res.status(404).json({ error: "Not found" });
    return res.json({ ...trailer, createdAt: trailer.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(trailersTable).where(eq(trailersTable.id, id));
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
