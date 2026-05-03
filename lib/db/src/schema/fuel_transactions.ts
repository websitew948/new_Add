import { pgTable, serial, integer, timestamp, varchar, numeric, text, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const fuelTransactionsTable = pgTable("fuel_transactions", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id").notNull(),
  driverId: integer("driver_id"),
  transactionDate: date("transaction_date").notNull(),
  fuelType: varchar("fuel_type", { length: 30 }).notNull().default("diesel"),
  gallons: numeric("gallons", { precision: 10, scale: 3 }).notNull(),
  pricePerGallon: numeric("price_per_gallon", { precision: 6, scale: 3 }).notNull(),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  state: varchar("state", { length: 2 }).notNull(),
  city: varchar("city", { length: 100 }),
  vendor: varchar("vendor", { length: 100 }),
  vendorChain: varchar("vendor_chain", { length: 80 }),
  cardNumber: varchar("card_number", { length: 30 }),
  odometer: integer("odometer"),
  referenceNumber: varchar("reference_number", { length: 100 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertFuelTransactionSchema = createInsertSchema(fuelTransactionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFuelTransaction = z.infer<typeof insertFuelTransactionSchema>;
export type FuelTransaction = typeof fuelTransactionsTable.$inferSelect;
