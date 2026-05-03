import { Router } from "express";
import { db } from "@workspace/db";
import { documentsTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { logActivity } from "./activity-logger";
import { sanitizeBody } from "./sanitize";

const TS = ["signedAt", "createdAt", "updatedAt"];
const router = Router();

function docNum(type: string) {
  const d = new Date();
  const p = type === "bol" ? "BOL" : type === "invoice" ? "INV" : type === "pod" ? "POD" : type === "rate_confirmation" ? "RC" : "DOC";
  return `${p}-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}-${Math.floor(Math.random()*99999).toString().padStart(5,"0")}`;
}

function fmt(r: Record<string, unknown>) {
  return {
    ...r,
    createdAt: r.createdAt instanceof Date ? (r.createdAt as Date).toISOString() : r.createdAt,
    updatedAt: r.updatedAt instanceof Date ? (r.updatedAt as Date).toISOString() : r.updatedAt,
    signedAt:  r.signedAt  instanceof Date ? (r.signedAt  as Date).toISOString() : r.signedAt,
    amount: r.amount ? Number(r.amount) : null,
    weight: r.weight ? Number(r.weight) : null,
  };
}

router.get("/", async (req, res) => {
  try {
    const loadId  = req.query.loadId  ? parseInt(String(req.query.loadId))  : null;
    const type    = req.query.type    ? String(req.query.type)    : null;
    const status  = req.query.status  ? String(req.query.status)  : null;
    const limit   = parseInt(String(req.query.limit || "50"));

    const conds: any[] = [];
    if (loadId) conds.push(eq(documentsTable.loadId, loadId));
    if (type)   conds.push(eq(documentsTable.type, type));
    if (status) conds.push(eq(documentsTable.status, status));

    const where = conds.length ? and(...conds) : undefined;
    const docs  = where
      ? await db.select().from(documentsTable).where(where).orderBy(desc(documentsTable.createdAt)).limit(limit)
      : await db.select().from(documentsTable).orderBy(desc(documentsTable.createdAt)).limit(limit);

    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(documentsTable);
    return res.json({ data: docs.map(d => fmt(d as any)), total: Number(count) });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const documentNumber = docNum(req.body.type || "doc");
    const body = sanitizeBody({ ...req.body, documentNumber }, TS);
    const [doc] = await db.insert(documentsTable).values(body as any).returning();
    await logActivity("document_created", `${doc.type?.toUpperCase()} ${documentNumber} created`, doc.id, "document");
    return res.status(201).json(fmt(doc as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const id   = parseInt(req.params.id);
    const body = sanitizeBody({ ...req.body, updatedAt: new Date() }, TS);
    const [doc] = await db.update(documentsTable).set(body as any).where(eq(documentsTable.id, id)).returning();
    if (!doc) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(doc as any));
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(documentsTable).where(eq(documentsTable.id, parseInt(req.params.id)));
    return res.json({ success: true });
  } catch (err) { req.log.error(err); return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
