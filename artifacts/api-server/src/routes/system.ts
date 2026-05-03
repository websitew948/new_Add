import { Router } from "express";
import { db } from "@workspace/db";
import { systemSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router = Router();
const SECRET = process.env.SESSION_SECRET || "biterlogistics-secret-2025";

function getUser(req: any) {
  const auth = req.headers.authorization;
  if (!auth) return null;
  try { return jwt.verify(auth.replace("Bearer ", ""), SECRET) as any; }
  catch { return null; }
}

async function getSetting(key: string): Promise<string | null> {
  try {
    const [row] = await db.select().from(systemSettingsTable).where(eq(systemSettingsTable.key, key)).limit(1);
    return row?.value ?? null;
  } catch { return null; }
}

async function setSetting(key: string, value: string, updatedBy?: string) {
  await db.insert(systemSettingsTable)
    .values({ key, value, updatedBy: updatedBy ?? null, updatedAt: new Date() })
    .onConflictDoUpdate({ target: systemSettingsTable.key, set: { value, updatedBy: updatedBy ?? null, updatedAt: new Date() } });
}

router.get("/maintenance", async (_req: any, res: any) => {
  try {
    const [enabled, message, eta, startedAt, enabledBy] = await Promise.all([
      getSetting("maintenance.enabled"),
      getSetting("maintenance.message"),
      getSetting("maintenance.eta"),
      getSetting("maintenance.startedAt"),
      getSetting("maintenance.enabledBy"),
    ]);
    return res.json({
      enabled: enabled === "true",
      message: message || "Scheduled maintenance in progress. We'll be back shortly.",
      eta: eta || "",
      startedAt: startedAt || null,
      enabledBy: enabledBy || null,
    });
  } catch {
    return res.json({ enabled: false, message: "", eta: "", startedAt: null, enabledBy: null });
  }
});

router.put("/maintenance", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin yetkisi gerekli" });

  const { enabled, message, eta } = req.body;
  const isEnabled = !!enabled;
  const now = new Date().toISOString();
  const by = user.email || "admin";

  try {
    await Promise.all([
      setSetting("maintenance.enabled", String(isEnabled), by),
      setSetting("maintenance.message", message || "Scheduled maintenance in progress.", by),
      setSetting("maintenance.eta", eta || "", by),
      setSetting("maintenance.startedAt", isEnabled ? now : "", by),
      setSetting("maintenance.enabledBy", isEnabled ? by : "", by),
    ]);
    return res.json({
      enabled: isEnabled,
      message: message || "Scheduled maintenance in progress.",
      eta: eta || "",
      startedAt: isEnabled ? now : null,
      enabledBy: isEnabled ? by : null,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/maintenance/emergency-off", async (req: any, res: any) => {
  const { emergencyKey } = req.body;
  const expected = `biter-emergency-${new Date().toISOString().slice(0, 10)}`;
  if (emergencyKey !== expected) {
    return res.status(403).json({ error: "Geçersiz acil anahtar" });
  }
  try {
    await Promise.all([
      setSetting("maintenance.enabled", "false"),
      setSetting("maintenance.startedAt", ""),
    ]);
    return res.json({ ok: true, message: "Bakım modu kapatıldı" });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/info", (_req: any, res: any) => {
  res.json({
    name: "BITERLOGISTICS",
    version: "2.0.0",
    platform: "Global Freight & Logistics Management",
    countries: 150,
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

export default router;
