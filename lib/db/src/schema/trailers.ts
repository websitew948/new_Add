import { pgTable, serial, text, boolean, integer, timestamp, varchar, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const trailersTable = pgTable("trailers", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id"),
  vehicleId: integer("vehicle_id"),
  trailerNumber: varchar("trailer_number", { length: 100 }).notNull(),
  trailerType: varchar("trailer_type", { length: 100 }).notNull(),
  length: integer("length"),
  capacity: integer("capacity"),
  licensePlate: varchar("license_plate", { length: 50 }),
  licensePlateState: varchar("license_plate_state", { length: 50 }),
  vin: varchar("vin", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull().default("available"),
  registrationExpiry: date("registration_expiry"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertTrailerSchema = createInsertSchema(trailersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTrailer = z.infer<typeof insertTrailerSchema>;
export type Trailer = typeof trailersTable.$inferSelect;
