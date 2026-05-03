import { Router } from "express";
import { db } from "@workspace/db";
import { driversTable, vehiclesTable, hosLogsTable, dvirReportsTable } from "@workspace/db";
import { eq, and, sql, lte, gte } from "drizzle-orm";

const router = Router();

router.get("/dashboard", async (req, res) => {
  try {
    const today = new Date();
    const thirtyDays = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const thirtyStr = thirtyDays.toISOString().split("T")[0];
    const todayStr = today.toISOString().split("T")[0];

    // Driver compliance checks
    const [totalDrivers] = await db.select({ count: sql<number>`count(*)` }).from(driversTable).where(eq(driversTable.status, "active"));
    const [expiredCdl] = await db.select({ count: sql<number>`count(*)` }).from(driversTable).where(and(eq(driversTable.status, "active"), sql`license_expiry < ${todayStr}`));
    const [expiringCdl] = await db.select({ count: sql<number>`count(*)` }).from(driversTable).where(and(eq(driversTable.status, "active"), sql`license_expiry >= ${todayStr} AND license_expiry <= ${thirtyStr}`));
    const [expiredMedical] = await db.select({ count: sql<number>`count(*)` }).from(driversTable).where(and(eq(driversTable.status, "active"), sql`medical_card_expiry < ${todayStr}`));
    const [expiringMedical] = await db.select({ count: sql<number>`count(*)` }).from(driversTable).where(and(eq(driversTable.status, "active"), sql`medical_card_expiry >= ${todayStr} AND medical_card_expiry <= ${thirtyStr}`));
    const [drugTestDue] = await db.select({ count: sql<number>`count(*)` }).from(driversTable).where(and(eq(driversTable.status, "active"), sql`drug_test_expiry < ${todayStr}`));
    const [bgCheckDue] = await db.select({ count: sql<number>`count(*)` }).from(driversTable).where(and(eq(driversTable.status, "active"), sql`background_check_date < ${new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]}`));

    // Vehicle compliance checks
    const [totalVehicles] = await db.select({ count: sql<number>`count(*)` }).from(vehiclesTable).where(eq(vehiclesTable.status, "active"));
    const [expiredRegistration] = await db.select({ count: sql<number>`count(*)` }).from(vehiclesTable).where(and(eq(vehiclesTable.status, "active"), sql`registration_expiry < ${todayStr}`));
    const [expiringRegistration] = await db.select({ count: sql<number>`count(*)` }).from(vehiclesTable).where(and(eq(vehiclesTable.status, "active"), sql`registration_expiry >= ${todayStr} AND registration_expiry <= ${thirtyStr}`));
    const [expiredInsurance] = await db.select({ count: sql<number>`count(*)` }).from(vehiclesTable).where(and(eq(vehiclesTable.status, "active"), sql`insurance_expiry < ${todayStr}`));
    const [expiringInsurance] = await db.select({ count: sql<number>`count(*)` }).from(vehiclesTable).where(and(eq(vehiclesTable.status, "active"), sql`insurance_expiry >= ${todayStr} AND insurance_expiry <= ${thirtyStr}`));
    const [annualInspectionDue] = await db.select({ count: sql<number>`count(*)` }).from(vehiclesTable).where(and(eq(vehiclesTable.status, "active"), sql`annual_inspection_due < ${todayStr}`));
    const [annualInspectionSoon] = await db.select({ count: sql<number>`count(*)` }).from(vehiclesTable).where(and(eq(vehiclesTable.status, "active"), sql`annual_inspection_due >= ${todayStr} AND annual_inspection_due <= ${thirtyStr}`));

    // HOS violations
    const [hosViolations] = await db.select({ count: sql<number>`count(*)` }).from(hosLogsTable).where(eq(hosLogsTable.hasViolation, true));

    // DVIR defects
    const [dvirDefects] = await db.select({ count: sql<number>`count(*)` }).from(dvirReportsTable).where(eq(dvirReportsTable.defectFound, true));

    const criticalAlerts: string[] = [];
    const warningAlerts: string[] = [];

    if (Number(expiredCdl.count) > 0) criticalAlerts.push(`${expiredCdl.count} driver(s) with EXPIRED CDL`);
    if (Number(expiredMedical.count) > 0) criticalAlerts.push(`${expiredMedical.count} driver(s) with EXPIRED Medical Certificate`);
    if (Number(expiredInsurance.count) > 0) criticalAlerts.push(`${expiredInsurance.count} vehicle(s) with EXPIRED Insurance`);
    if (Number(annualInspectionDue.count) > 0) criticalAlerts.push(`${annualInspectionDue.count} vehicle(s) OVERDUE for Annual Inspection`);
    if (Number(drugTestDue.count) > 0) criticalAlerts.push(`${drugTestDue.count} driver(s) with OVERDUE Drug Test`);
    if (Number(expiredRegistration.count) > 0) criticalAlerts.push(`${expiredRegistration.count} vehicle(s) with EXPIRED Registration`);

    if (Number(expiringCdl.count) > 0) warningAlerts.push(`${expiringCdl.count} CDL(s) expiring within 30 days`);
    if (Number(expiringMedical.count) > 0) warningAlerts.push(`${expiringMedical.count} Medical Certificate(s) expiring within 30 days`);
    if (Number(expiringInsurance.count) > 0) warningAlerts.push(`${expiringInsurance.count} Insurance policy(ies) expiring within 30 days`);
    if (Number(annualInspectionSoon.count) > 0) warningAlerts.push(`${annualInspectionSoon.count} Annual Inspection(s) due within 30 days`);
    if (Number(expiringRegistration.count) > 0) warningAlerts.push(`${expiringRegistration.count} Vehicle Registration(s) expiring within 30 days`);
    if (Number(bgCheckDue.count) > 0) warningAlerts.push(`${bgCheckDue.count} driver(s) due for Background Check renewal`);

    const complianceScore = Math.max(0, 100 - (Number(criticalAlerts.length) * 15) - (Number(warningAlerts.length) * 5));

    return res.json({
      complianceScore,
      drivers: {
        total: Number(totalDrivers.count),
        expiredCdl: Number(expiredCdl.count),
        expiringCdl: Number(expiringCdl.count),
        expiredMedical: Number(expiredMedical.count),
        expiringMedical: Number(expiringMedical.count),
        drugTestDue: Number(drugTestDue.count),
        bgCheckDue: Number(bgCheckDue.count),
      },
      vehicles: {
        total: Number(totalVehicles.count),
        expiredRegistration: Number(expiredRegistration.count),
        expiringRegistration: Number(expiringRegistration.count),
        expiredInsurance: Number(expiredInsurance.count),
        expiringInsurance: Number(expiringInsurance.count),
        annualInspectionDue: Number(annualInspectionDue.count),
        annualInspectionSoon: Number(annualInspectionSoon.count),
      },
      hos: { violations: Number(hosViolations.count) },
      dvir: { defectsFound: Number(dvirDefects.count) },
      criticalAlerts,
      warningAlerts,
    });
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
