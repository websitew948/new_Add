import { Router } from "express";
import { db } from "@workspace/db";
import { customersTable } from "@workspace/db";
import { eq, and, desc, sql, ilike, or } from "drizzle-orm";
import { logActivity } from "./activity-logger";
import { sanitizeBody } from "./sanitize";

const router = Router();

function fmt(r: Record<string, unknown>) {
  return {
    ...r,
    createdAt:    r.createdAt    instanceof Date ? (r.createdAt as Date).toISOString()    : r.createdAt,
    updatedAt:    r.updatedAt    instanceof Date ? (r.updatedAt as Date).toISOString()    : r.updatedAt,
    creditLimit:  r.creditLimit  ? Number(r.creditLimit)  : null,
    totalRevenue: r.totalRevenue ? Number(r.totalRevenue) : 0,
    totalLoads:   r.totalLoads   ? Number(r.totalLoads)   : 0,
  };
}

router.get("/", async (req, res) => {
  try {
    const type   = req.query.type   ? String(req.query.type)   : null;
    const status = req.query.status ? String(req.query.status) : null;
    const search = req.query.search ? String(req.query.search) : null;
    const limit  = parseInt(String(req.query.limit  || "100"));
    const offset = parseInt(String(req.query.offset || "0"));

    const conds: any[] = [];
    if (type)   conds.push(eq(customersTable.type,   type));
    if (status) conds.push(eq(customersTable.status, status));
    if (search) conds.push(or(ilike(customersTable.companyName, `%${search}%`), ilike(customersTable.city, `%${search}%`)));

    const where = conds.length ? and(...conds) : undefined;
    const rows = where
      ? await db.select().from(customersTable).where(where).orderBy(desc(customersTable.createdAt)).limit(limit).offset(offset)
      : await db.select().from(customersTable).orderBy(desc(customersTable.createdAt)).limit(limit).offset(offset);

    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(customersTable);

    return res.json({ data: rows.map(r => fmt(r as any)), total: Number(count) });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Failed to fetch customers" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(customersTable).where(eq(customersTable.id, id));
    if (!row) return res.status(404).json({ error: "Customer not found" });
    return res.json(fmt(row as any));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Failed to fetch customer" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = sanitizeBody(req.body, []);
    const { creditLimit, totalRevenue, ...rest } = body;
    const [row] = await db.insert(customersTable).values({
      ...rest,
      creditLimit:  creditLimit  != null ? String(creditLimit)  : null,
      totalRevenue: totalRevenue != null ? String(totalRevenue) : "0",
    } as any).returning();
    await logActivity("customer_created", `Customer created: ${row.companyName}`, row.id, "customer");
    return res.status(201).json(fmt(row as any));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Failed to create customer" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = sanitizeBody(req.body, []);
    const { creditLimit, totalRevenue, id: _id, createdAt, updatedAt, ...rest } = body;
    const updates: any = { ...rest, updatedAt: new Date() };
    if (creditLimit  != null) updates.creditLimit  = String(creditLimit);
    if (totalRevenue != null) updates.totalRevenue = String(totalRevenue);

    const [row] = await db.update(customersTable).set(updates).where(eq(customersTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Customer not found" });
    await logActivity("customer_updated", `Customer updated: ${row.companyName}`, row.id, "customer");
    return res.json(fmt(row as any));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Failed to update customer" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.delete(customersTable).where(eq(customersTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Customer not found" });
    await logActivity("customer_deleted", `Customer deleted: ${row.companyName}`, row.id, "customer");
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Failed to delete customer" });
  }
});

export default router;
