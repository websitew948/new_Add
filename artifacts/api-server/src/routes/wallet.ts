import { Router } from "express";
import { db } from "@workspace/db";
import { walletTransactionsTable, walletBalancesTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router = Router();
const SECRET = process.env.SESSION_SECRET || "biterlogistics-secret-2025";

function getUser(req: any) {
  const auth = req.headers.authorization;
  if (!auth) return null;
  try { return jwt.verify(auth.replace("Bearer ", ""), SECRET) as any; }
  catch { return null; }
}

function genCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function getOrCreateWallet(userId: number) {
  const [existing] = await db.select().from(walletBalancesTable).where(eq(walletBalancesTable.userId, userId)).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(walletBalancesTable).values({
    userId,
    balance: "25000.00",
    code: genCode(),
    pin: "1234",
    updatedAt: new Date(),
  }).returning();
  return created;
}

router.get("/", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const userId = user.userId ?? user.id;
  try {
    const wallet = await getOrCreateWallet(userId);
    const txs = await db.select().from(walletTransactionsTable)
      .where(eq(walletTransactionsTable.userId, userId))
      .orderBy(desc(walletTransactionsTable.createdAt))
      .limit(50);
    return res.json({
      balance: Number(wallet.balance),
      code: wallet.code,
      transactions: txs.map(t => ({
        id: t.id,
        type: t.type,
        amount: Number(t.amount),
        from: t.fromName,
        to: t.toName,
        toCode: t.toCode,
        desc: t.description,
        category: t.category,
        date: t.createdAt.toISOString(),
        balanceBefore: t.balanceBefore ? Number(t.balanceBefore) : null,
        balanceAfter: t.balanceAfter ? Number(t.balanceAfter) : null,
      })),
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/refresh-code", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const userId = user.userId ?? user.id;
  try {
    const newCode = genCode();
    await db.update(walletBalancesTable).set({ code: newCode, updatedAt: new Date() }).where(eq(walletBalancesTable.userId, userId));
    return res.json({ code: newCode });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/send", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const userId = user.userId ?? user.id;

  const { toCode, amount, note, pin } = req.body;
  const amt = Number(amount);

  if (!toCode || toCode.length !== 6) return res.status(400).json({ error: "6 haneli geçerli bir kod girin" });
  if (!amt || amt <= 0) return res.status(400).json({ error: "Geçerli bir tutar girin" });
  if (!pin || pin.length !== 4) return res.status(400).json({ error: "4 haneli PIN girin" });

  try {
    const senderWallet = await getOrCreateWallet(userId);
    const senderBalance = Number(senderWallet.balance);

    if (pin !== senderWallet.pin) return res.status(400).json({ error: "Hatalı PIN" });
    if (amt > senderBalance) return res.status(400).json({ error: "Yetersiz bakiye" });

    const [recipientWallet] = await db.select().from(walletBalancesTable).where(eq(walletBalancesTable.code, toCode)).limit(1);

    const newSenderBalance = senderBalance - amt;
    await db.update(walletBalancesTable).set({ balance: String(newSenderBalance), updatedAt: new Date() }).where(eq(walletBalancesTable.userId, userId));

    const [tx] = await db.insert(walletTransactionsTable).values({
      userId,
      type: "debit",
      amount: String(amt),
      toName: recipientWallet ? `Kod ${toCode}` : `Kod ${toCode}`,
      toCode,
      description: note || "Transfer",
      category: "transfer",
      balanceBefore: String(senderBalance),
      balanceAfter: String(newSenderBalance),
    }).returning();

    if (recipientWallet) {
      const recipientBalance = Number(recipientWallet.balance);
      const newRecipientBalance = recipientBalance + amt;
      await db.update(walletBalancesTable).set({ balance: String(newRecipientBalance), updatedAt: new Date() }).where(eq(walletBalancesTable.userId, recipientWallet.userId));
      await db.insert(walletTransactionsTable).values({
        userId: recipientWallet.userId,
        type: "credit",
        amount: String(amt),
        fromName: `${user.firstName} ${user.lastName}`,
        description: note || "Transfer alındı",
        category: "transfer",
        balanceBefore: String(recipientBalance),
        balanceAfter: String(newRecipientBalance),
      });
    }

    return res.json({
      ok: true,
      tx: {
        id: tx.id,
        type: "debit",
        amount: amt,
        toCode,
        desc: note || "Transfer",
        date: tx.createdAt.toISOString(),
      },
      newBalance: newSenderBalance,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/transactions", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const userId = user.userId ?? user.id;
  try {
    const txs = await db.select().from(walletTransactionsTable)
      .where(eq(walletTransactionsTable.userId, userId))
      .orderBy(desc(walletTransactionsTable.createdAt))
      .limit(100);
    return res.json(txs.map(t => ({
      id: t.id,
      type: t.type,
      amount: Number(t.amount),
      from: t.fromName,
      to: t.toName,
      toCode: t.toCode,
      desc: t.description,
      category: t.category,
      date: t.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
