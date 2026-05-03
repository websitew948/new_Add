import { pgTable, serial, integer, timestamp, varchar, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const iftaMileageTable = pgTable("ifta_mileage", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id").notNull(),
  quarter: integer("quarter").notNull(),
  year: integer("year").notNull(),
  state: varchar("state", { length: 2 }).notNull(),
  jurisdiction: varchar("jurisdiction", { length: 100 }),
  totalMiles: numeric("total_miles", { precision: 10, scale: 2 }).notNull().default("0"),
  taxableMiles: numeric("taxable_miles", { precision: 10, scale: 2 }).notNull().default("0"),
  taxPaidGallons: numeric("tax_paid_gallons", { precision: 10, scale: 3 }).notNull().default("0"),
  taxRate: numeric("tax_rate", { precision: 6, scale: 4 }),
  taxDue: numeric("tax_due", { precision: 10, scale: 2 }).notNull().default("0"),
  fuelPurchasedGallons: numeric("fuel_purchased_gallons", { precision: 10, scale: 3 }).notNull().default("0"),
  fuelCost: numeric("fuel_cost", { precision: 10, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertIftaMileageSchema = createInsertSchema(iftaMileageTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertIftaMileage = z.infer<typeof insertIftaMileageSchema>;
export type IftaMileage = typeof iftaMileageTable.$inferSelect;
