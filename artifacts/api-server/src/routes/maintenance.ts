import { Router } from "express";
import { db } from "@workspace/db";
import { maintenanceOrdersTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { logActivity } from "./activity-logger";
import { sanitizeBody } from "./sanitize";

const DATE_FIELDS = ["scheduledDate", "completedDate", "nextServiceDate", "createdAt", "updatedAt"];
const router = Router();

function genWO() {
  const d = new Date();
  return `WO-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}-${Math.floor(Math.random()*99999).toString().padStart(5,"0")}`;
}

function fmt(r: Record<string, unknown>) {
  const dateStr = (v: unknown) => v instanceof Date ? (v as Date).toISOString().split("T")[0] : v;
  return {
    ...r,
    createdAt:      r.createdAt      instanceof Date ? (r.createdAt as Date).toISOString() : r.createdAt,
    updatedAt:      r.updatedAt      instanceof Date ? (r.updatedAt as Date).toISOString() : r.updatedAt,
    scheduledDate:  dateStr(r.scheduledDate),
    completedDate:  dateStr(r.completedDate),
    nextServiceDate:dateStr(r.nextServiceDate),
    totalCost:  r.totalCost  ? Number(r.totalCost)  : null,
    partsCost:  r.partsCost  ? Number(r.partsCost)  : null,
    laborCost:  r.laborCost  ? Number(r.laborCost)  : null,
    laborHours: r.laborHours ? Number(r.laborHours) : null,
  };
}

router.get("/", async (req, res) => {
  try {
    const vehicleId = req.query.vehicleId ? parseInt(String(req.query.vehicleId)) : null;
    const status    = req.query.status    ? String(req.query.status)    : null;
    const limit     = parseInt(String(req.query.limit || "50"));

    const conds: any[] = [];
    if (vehicleId) conds.push(eq(maintenanceOrdersTable.vehicleId, vehicleId));
    if (status)    conds.push(eq(maintenanceOrdersTable.status,    status));

    const where  = conds.length ? and(...conds) : undefined;
    const orders = where
      ? await db.select().from(maintenanceOrdersTable).where(where).orderBy(desc(maintenanceOrdersTable.createdAt)).limit(limit)
      : await db.select().from(maintenanceOrdersTable).orderBy(desc(maintenanceOrdersTable.createdAt)).limit(limit);

    const [{ count }]        = await db.select({ count: sql<number>`count(*)` }).from(maintenanceOrdersTable);
    const [{ count: overdue }] = await db.select({ count: sql<number>`count(*)` }).from(maintenanceOrdersTable).where(eq(maintenanceOrdersTable.status, "overdue"));

    return res.json({ data: orders.map(o => fmt(o as any)), total: Number(count), overdue: Number(overdue) });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const workOrderNumber = genWO();
    const body = sanitizeBody({ ...req.body, workOrderNumber }, DATE_FIELDS);
    const [order] = await db.insert(maintenanceOrdersTable).values(body as any).returning();
    await logActivity("maintenance_created", `Work order ${workOrderNumber} created`, order.id, "maintenance");
    return res.status(201).json(fmt(order as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const id   = parseInt(req.params.id);
    const body = sanitizeBody({ ...req.body, updatedAt: new Date() }, DATE_FIELDS);
    const [order] = await db.update(maintenanceOrdersTable).set(body as any).where(eq(maintenanceOrdersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(order as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(maintenanceOrdersTable).where(eq(maintenanceOrdersTable.id, parseInt(req.params.id)));
    return res.json({ success: true });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
