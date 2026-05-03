import { pgTable, serial, integer, timestamp, varchar, numeric, text, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const driverSettlementsTable = pgTable("driver_settlements", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull(),
  settlementNumber: varchar("settlement_number", { length: 50 }).notNull().unique(),
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  payType: varchar("pay_type", { length: 30 }).notNull().default("per_mile"),
  payRate: numeric("pay_rate", { precision: 8, scale: 4 }),
  totalMiles: numeric("total_miles", { precision: 10, scale: 2 }),
  loadIds: text("load_ids"),
  totalLoads: integer("total_loads").notNull().default(0),
  grossPay: numeric("gross_pay", { precision: 10, scale: 2 }).notNull().default("0"),
  fuelAdvance: numeric("fuel_advance", { precision: 10, scale: 2 }).notNull().default("0"),
  escrowDeduction: numeric("escrow_deduction", { precision: 10, scale: 2 }).notNull().default("0"),
  insuranceDeduction: numeric("insurance_deduction", { precision: 10, scale: 2 }).notNull().default("0"),
  otherDeductions: numeric("other_deductions", { precision: 10, scale: 2 }).notNull().default("0"),
  otherDeductionNotes: text("other_deduction_notes"),
  bonuses: numeric("bonuses", { precision: 10, scale: 2 }).notNull().default("0"),
  netPay: numeric("net_pay", { precision: 10, scale: 2 }).notNull().default("0"),
  status: varchar("status", { length: 20 }).notNull().default("draft"),
  approvedBy: integer("approved_by"),
  approvedAt: timestamp("approved_at"),
  paidAt: timestamp("paid_at"),
  paymentMethod: varchar("payment_method", { length: 50 }),
  checkNumber: varchar("check_number", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDriverSettlementSchema = createInsertSchema(driverSettlementsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDriverSettlement = z.infer<typeof insertDriverSettlementSchema>;
export type DriverSettlement = typeof driverSettlementsTable.$inferSelect;
