import { Router } from "express";
import { db } from "@workspace/db";
import { subscriptionsTable, companiesTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
import { logActivity } from "./activity-logger";

const router = Router();

const PLAN_CONFIG = {
  basic: { monthlyRate: "500.00", maxDrivers: 10, maxVehicles: 10, features: ["tracking", "loads", "drivers", "vehicles"] },
  professional: { monthlyRate: "1000.00", maxDrivers: 50, maxVehicles: 50, features: ["tracking", "loads", "drivers", "vehicles", "trailers", "tachometer", "biometrics", "ai_chat", "analytics"] },
  enterprise: { monthlyRate: "2500.00", maxDrivers: 999, maxVehicles: 999, features: ["tracking", "loads", "drivers", "vehicles", "trailers", "tachometer", "biometrics", "ai_chat", "analytics", "api_access", "priority_support", "custom_integrations"] },
};

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page || "1"));
    const limit = parseInt(String(req.query.limit || "20"));
    const status = String(req.query.status || "");
    const offset = (page - 1) * limit;

    const conditions = [];
    if (status) conditions.push(eq(subscriptionsTable.status, status));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const subs = whereClause
      ? await db.select().from(subscriptionsTable).where(whereClause).limit(limit).offset(offset)
      : await db.select().from(subscriptionsTable).limit(limit).offset(offset);
    const [{ count }] = whereClause
      ? await db.select({ count: sql<number>`count(*)` }).from(subscriptionsTable).where(whereClause)
      : await db.select({ count: sql<number>`count(*)` }).from(subscriptionsTable);

    const companies = await db.select({ id: companiesTable.id, name: companiesTable.name }).from(companiesTable);
    const companyMap = Object.fromEntries(companies.map(c => [c.id, c.name]));
    const formatted = subs.map(s => ({ ...s, monthlyRate: Number(s.monthlyRate), createdAt: s.createdAt.toISOString(), companyName: companyMap[s.companyId] || null }));
    return res.json({ data: formatted, total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { companyId, plan, startDate } = req.body;
    const config = PLAN_CONFIG[plan as keyof typeof PLAN_CONFIG] || PLAN_CONFIG.professional;
    const start = startDate ? new Date(startDate) : new Date();
    const nextBilling = new Date(start);
    nextBilling.setMonth(nextBilling.getMonth() + 1);

    const [sub] = await db.insert(subscriptionsTable).values({
      companyId,
      plan,
      status: "active",
      monthlyRate: config.monthlyRate,
      startDate: start.toISOString().split("T")[0],
      nextBillingDate: nextBilling.toISOString().split("T")[0],
      maxDrivers: config.maxDrivers,
      maxVehicles: config.maxVehicles,
      features: config.features,
    }).returning();
    await logActivity("subscription_created", `${plan} subscription created for company ${companyId}`, sub.id, "subscription");
    return res.status(201).json({ ...sub, monthlyRate: Number(sub.monthlyRate), createdAt: sub.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [sub] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.id, id)).limit(1);
    if (!sub) return res.status(404).json({ error: "Not found" });
    return res.json({ ...sub, monthlyRate: Number(sub.monthlyRate), createdAt: sub.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [sub] = await db.update(subscriptionsTable).set(req.body).where(eq(subscriptionsTable.id, id)).returning();
    if (!sub) return res.status(404).json({ error: "Not found" });
    return res.json({ ...sub, monthlyRate: Number(sub.monthlyRate), createdAt: sub.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/cancel", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [sub] = await db.update(subscriptionsTable).set({ status: "cancelled", endDate: new Date().toISOString().split("T")[0] }).where(eq(subscriptionsTable.id, id)).returning();
    if (!sub) return res.status(404).json({ error: "Not found" });
    await logActivity("subscription_cancelled", `Subscription ${id} cancelled`, id, "subscription");
    return res.json({ ...sub, monthlyRate: Number(sub.monthlyRate), createdAt: sub.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
