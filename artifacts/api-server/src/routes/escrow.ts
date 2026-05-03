import { Router } from "express";
import { db } from "@workspace/db";
import { escrowContractsTable, loadsTable, usersTable } from "@workspace/db";
import { eq, desc, or, and, sql } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router = Router();
const SECRET = process.env.SESSION_SECRET || "biterlogistics-secret-2025";

function getUser(req: any) {
  const auth = req.headers.authorization;
  if (!auth) return null;
  try {
    return jwt.verify(auth.replace("Bearer ", ""), SECRET) as any;
  } catch { return null; }
}

function genId() {
  return `ESC-${Date.now()}-${Math.floor(Math.random() * 9999).toString().padStart(4, "0")}`;
}

function fmtEscrow(e: any) {
  return {
    ...e,
    amount: Number(e.amount),
    expiresAt: e.expiresAt instanceof Date ? e.expiresAt.toISOString() : e.expiresAt,
    releasedAt: e.releasedAt instanceof Date ? e.releasedAt.toISOString() : e.releasedAt,
    cancelledAt: e.cancelledAt instanceof Date ? e.cancelledAt.toISOString() : e.cancelledAt,
    createdAt: e.createdAt instanceof Date ? e.createdAt.toISOString() : e.createdAt,
    updatedAt: e.updatedAt instanceof Date ? e.updatedAt.toISOString() : e.updatedAt,
  };
}

router.get("/", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  try {
    const rows = user.role === "admin"
      ? await db.select().from(escrowContractsTable).orderBy(desc(escrowContractsTable.createdAt)).limit(100)
      : await db.select().from(escrowContractsTable).where(
          or(
            eq(escrowContractsTable.senderId, user.userId ?? user.id),
            eq(escrowContractsTable.receiverId, user.userId ?? user.id)
          )
        ).orderBy(desc(escrowContractsTable.createdAt)).limit(100);

    return res.json({ data: rows.map(fmtEscrow), total: rows.length });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/create", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { amount, receiverCode, description, loadId, expiresInHours = 72 } = req.body;

  if (!amount || Number(amount) <= 0)
    return res.status(400).json({ error: "Geçerli bir tutar gerekli" });
  if (!receiverCode)
    return res.status(400).json({ error: "Alıcı kodu gerekli" });
  if (!description)
    return res.status(400).json({ error: "Açıklama gerekli" });

  try {
    const [escrow] = await db.insert(escrowContractsTable).values({
      id: genId(),
      senderId: user.userId ?? user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      receiverCode: String(receiverCode),
      amount: String(Number(amount)),
      description,
      loadId: loadId || null,
      status: "pending",
      expiresAt: new Date(Date.now() + Number(expiresInHours) * 3600 * 1000),
    }).returning();

    req.log.info({ escrowId: escrow.id }, "Escrow created");
    return res.status(201).json(fmtEscrow(escrow));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/claim", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  try {
    const [escrow] = await db.select().from(escrowContractsTable).where(eq(escrowContractsTable.id, req.params.id)).limit(1);
    if (!escrow) return res.status(404).json({ error: "Escrow bulunamadı" });
    if (escrow.status !== "pending") return res.status(400).json({ error: "Bu escrow artık talep edilemez" });
    if (escrow.senderId === (user.userId ?? user.id)) return res.status(400).json({ error: "Kendi escrow'unuzu talep edemezsiniz" });
    if (escrow.receiverId) return res.status(400).json({ error: "Bu escrow zaten talep edildi" });
    if (new Date(escrow.expiresAt) < new Date()) return res.status(400).json({ error: "Escrow süresi doldu" });

    const receiverCode = req.body.code;
    if (String(receiverCode) !== String(escrow.receiverCode))
      return res.status(400).json({ error: "Hatalı alıcı kodu" });

    const [updated] = await db.update(escrowContractsTable).set({
      receiverId: user.userId ?? user.id,
      receiverName: `${user.firstName} ${user.lastName}`,
      status: "claimed",
      updatedAt: new Date(),
    }).where(eq(escrowContractsTable.id, req.params.id)).returning();

    return res.json(fmtEscrow(updated));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/confirm", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  try {
    const [escrow] = await db.select().from(escrowContractsTable).where(eq(escrowContractsTable.id, req.params.id)).limit(1);
    if (!escrow) return res.status(404).json({ error: "Escrow bulunamadı" });
    if (!["claimed", "awaiting_release"].includes(escrow.status))
      return res.status(400).json({ error: "Bu escrow onaylanamaz" });

    const userId = user.userId ?? user.id;
    let updateData: any = { updatedAt: new Date() };

    if (userId === escrow.senderId) updateData.senderConfirmed = true;
    else if (userId === escrow.receiverId) updateData.receiverConfirmed = true;
    else return res.status(403).json({ error: "Bu escrow'a erişim yetkiniz yok" });

    const willRelease = (updateData.senderConfirmed || escrow.senderConfirmed) && (updateData.receiverConfirmed || escrow.receiverConfirmed);
    if (willRelease) {
      updateData.status = "released";
      updateData.releasedAt = new Date();
    } else {
      updateData.status = "awaiting_release";
    }

    const [updated] = await db.update(escrowContractsTable).set(updateData).where(eq(escrowContractsTable.id, req.params.id)).returning();
    return res.json(fmtEscrow(updated));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/dispute", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  try {
    const [escrow] = await db.select().from(escrowContractsTable).where(eq(escrowContractsTable.id, req.params.id)).limit(1);
    if (!escrow) return res.status(404).json({ error: "Escrow bulunamadı" });
    if (!["claimed", "awaiting_release"].includes(escrow.status))
      return res.status(400).json({ error: "Bu escrow'a itiraz edilemez" });

    const userId = user.userId ?? user.id;
    if (userId !== escrow.senderId && userId !== escrow.receiverId)
      return res.status(403).json({ error: "Erişim yetkiniz yok" });

    const [updated] = await db.update(escrowContractsTable).set({
      status: "disputed",
      disputeReason: req.body.reason || "Belirtilmedi",
      updatedAt: new Date(),
    }).where(eq(escrowContractsTable.id, req.params.id)).returning();

    return res.json(fmtEscrow(updated));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/cancel", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  try {
    const [escrow] = await db.select().from(escrowContractsTable).where(eq(escrowContractsTable.id, req.params.id)).limit(1);
    if (!escrow) return res.status(404).json({ error: "Escrow bulunamadı" });
    if (escrow.status !== "pending") return res.status(400).json({ error: "Sadece bekleyen escrow'lar iptal edilebilir" });

    const userId = user.userId ?? user.id;
    if (userId !== escrow.senderId && user.role !== "admin")
      return res.status(403).json({ error: "Erişim yetkiniz yok" });

    const [updated] = await db.update(escrowContractsTable).set({
      status: "cancelled",
      cancelledAt: new Date(),
      updatedAt: new Date(),
    }).where(eq(escrowContractsTable.id, req.params.id)).returning();

    return res.json(fmtEscrow(updated));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/admin-release", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin yetkisi gerekli" });

  const { releaseTo } = req.body;
  if (!["sender", "receiver"].includes(releaseTo))
    return res.status(400).json({ error: "releaseTo 'sender' veya 'receiver' olmalı" });

  try {
    const [updated] = await db.update(escrowContractsTable).set({
      status: "released",
      releasedAt: new Date(),
      adminReleasedTo: releaseTo,
      updatedAt: new Date(),
    }).where(eq(escrowContractsTable.id, req.params.id)).returning();

    if (!updated) return res.status(404).json({ error: "Escrow bulunamadı" });
    req.log.info({ escrowId: updated.id, releaseTo }, "Admin escrow release");
    return res.json(fmtEscrow(updated));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin yetkisi gerekli" });

  try {
    const all = await db.select().from(escrowContractsTable);
    const totalAmount = all.reduce((s, e) => s + Number(e.amount), 0);
    const released = all.filter(e => e.status === "released");
    const releasedAmount = released.reduce((s, e) => s + Number(e.amount), 0);

    return res.json({
      total: all.length,
      pending: all.filter(e => e.status === "pending").length,
      claimed: all.filter(e => e.status === "claimed").length,
      awaitingRelease: all.filter(e => e.status === "awaiting_release").length,
      released: released.length,
      disputed: all.filter(e => e.status === "disputed").length,
      cancelled: all.filter(e => e.status === "cancelled").length,
      totalAmount,
      releasedAmount,
      pendingAmount: all.filter(e => ["pending","claimed","awaiting_release"].includes(e.status)).reduce((s, e) => s + Number(e.amount), 0),
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
