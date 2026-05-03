import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq, ilike, or, sql } from "drizzle-orm";
import { logActivity } from "./activity-logger";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page || "1"));
    const limit = parseInt(String(req.query.limit || "20"));
    const search = String(req.query.search || "");
    const role = String(req.query.role || "");
    const offset = (page - 1) * limit;

    let query = db.select().from(usersTable);
    let countQuery = db.select({ count: sql<number>`count(*)` }).from(usersTable);

    const conditions = [];
    if (search) {
      conditions.push(or(
        ilike(usersTable.firstName, `%${search}%`),
        ilike(usersTable.lastName, `%${search}%`),
        ilike(usersTable.email, `%${search}%`)
      ));
    }
    if (role) conditions.push(eq(usersTable.role, role));

    const users = await query.limit(limit).offset(offset);
    const [{ count }] = await countQuery;

    const safeUsers = users.map(({ passwordHash: _, ...u }) => ({ ...u, createdAt: u.createdAt.toISOString() }));
    return res.json({ data: safeUsers, total: Number(count), page, limit });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, role, companyId } = req.body;
    const passwordHash = await bcrypt.hash(password || "FreightLink2024!", 10);
    const [user] = await db.insert(usersTable).values({
      email: email.toLowerCase(), passwordHash, firstName, lastName,
      phone: phone || null, role: role || "dispatcher", companyId: companyId || null,
    }).returning();
    await logActivity("user_created", `User ${firstName} ${lastName} created`, user.id, "user");
    const { passwordHash: _, ...safeUser } = user;
    return res.status(201).json({ ...safeUser, createdAt: safeUser.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!user) return res.status(404).json({ error: "Not found" });
    const { passwordHash: _, ...safeUser } = user;
    return res.json({ ...safeUser, createdAt: safeUser.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { firstName, lastName, phone, role, isActive, companyId } = req.body;
    const updates: Record<string, unknown> = {};
    if (firstName != null) updates.firstName = firstName;
    if (lastName != null) updates.lastName = lastName;
    if (phone != null) updates.phone = phone;
    if (role != null) updates.role = role;
    if (isActive != null) updates.isActive = isActive;
    if (companyId != null) updates.companyId = companyId;
    const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
    if (!user) return res.status(404).json({ error: "Not found" });
    const { passwordHash: _, ...safeUser } = user;
    return res.json({ ...safeUser, createdAt: safeUser.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(usersTable).where(eq(usersTable.id, id));
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
