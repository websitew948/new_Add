import { pgTable, serial, integer, timestamp, varchar, text, boolean, numeric, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const documentsTable = pgTable("documents", {
  id: serial("id").primaryKey(),
  loadId: integer("load_id"),
  driverId: integer("driver_id"),
  vehicleId: integer("vehicle_id"),
  companyId: integer("company_id"),
  documentNumber: varchar("document_number", { length: 80 }).notNull().unique(),
  type: varchar("type", { length: 50 }).notNull(),
  status: varchar("status", { length: 30 }).notNull().default("draft"),
  shipperName: varchar("shipper_name", { length: 200 }),
  shipperAddress: text("shipper_address"),
  consigneeName: varchar("consignee_name", { length: 200 }),
  consigneeAddress: text("consignee_address"),
  carrierName: varchar("carrier_name", { length: 200 }),
  carrierMcNumber: varchar("carrier_mc_number", { length: 50 }),
  proNumber: varchar("pro_number", { length: 80 }),
  poNumber: varchar("po_number", { length: 80 }),
  shipperRefNumber: varchar("shipper_ref_number", { length: 80 }),
  commodity: varchar("commodity", { length: 255 }),
  weight: numeric("weight", { precision: 10, scale: 2 }),
  pieces: integer("pieces"),
  freightClass: varchar("freight_class", { length: 20 }),
  hazmat: boolean("hazmat").notNull().default(false),
  specialInstructions: text("special_instructions"),
  originCity: varchar("origin_city", { length: 100 }),
  originState: varchar("origin_state", { length: 50 }),
  destinationCity: varchar("destination_city", { length: 100 }),
  destinationState: varchar("destination_state", { length: 50 }),
  pickupDate: date("pickup_date"),
  deliveryDate: date("delivery_date"),
  amount: numeric("amount", { precision: 10, scale: 2 }),
  signedAt: timestamp("signed_at"),
  signedBy: varchar("signed_by", { length: 100 }),
  receivedBy: varchar("received_by", { length: 100 }),
  fileUrl: text("file_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDocumentSchema = createInsertSchema(documentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documentsTable.$inferSelect;
