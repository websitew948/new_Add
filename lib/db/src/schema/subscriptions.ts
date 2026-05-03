import { pgTable, serial, text, integer, timestamp, varchar, numeric, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const subscriptionsTable = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull(),
  plan: varchar("plan", { length: 50 }).notNull().default("professional"),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  monthlyRate: numeric("monthly_rate", { precision: 10, scale: 2 }).notNull().default("1000.00"),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  nextBillingDate: date("next_billing_date"),
  maxDrivers: integer("max_drivers").notNull().default(50),
  maxVehicles: integer("max_vehicles").notNull().default(50),
  features: text("features").array(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertSubscriptionSchema = createInsertSchema(subscriptionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptionsTable.$inferSelect;
