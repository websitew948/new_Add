import { pgTable, serial, integer, timestamp, varchar, numeric, boolean, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const customersTable = pgTable("customers", {
  id: serial("id").primaryKey(),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  contactFirstName: varchar("contact_first_name", { length: 100 }),
  contactLastName: varchar("contact_last_name", { length: 100 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  type: varchar("type", { length: 50 }).notNull().default("shipper"),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  creditLimit: numeric("credit_limit", { precision: 10, scale: 2 }),
  paymentTerms: varchar("payment_terms", { length: 50 }).notNull().default("net_30"),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 10 }),
  zip: varchar("zip", { length: 20 }),
  country: varchar("country", { length: 10 }).notNull().default("US"),
  dotNumber: varchar("dot_number", { length: 50 }),
  mcNumber: varchar("mc_number", { length: 50 }),
  notes: text("notes"),
  preferredLanes: text("preferred_lanes"),
  totalLoads: integer("total_loads").notNull().default(0),
  totalRevenue: numeric("total_revenue", { precision: 12, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCustomerSchema = createInsertSchema(customersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customersTable.$inferSelect;
