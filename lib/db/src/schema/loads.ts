import { pgTable, serial, text, integer, timestamp, varchar, numeric, date, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const loadsTable = pgTable("loads", {
  id: serial("id").primaryKey(),
  loadNumber: varchar("load_number", { length: 50 }).notNull().unique(),
  shipperId: integer("shipper_id"),
  driverId: integer("driver_id"),
  vehicleId: integer("vehicle_id"),
  trailerId: integer("trailer_id"),
  companyId: integer("company_id"),
  status: varchar("status", { length: 50 }).notNull().default("pending"),

  // Origin
  originAddress: text("origin_address"),
  originCity: varchar("origin_city", { length: 100 }).notNull(),
  originState: varchar("origin_state", { length: 50 }),
  originZip: varchar("origin_zip", { length: 20 }),

  // Destination
  destinationAddress: text("destination_address"),
  destinationCity: varchar("destination_city", { length: 100 }).notNull(),
  destinationState: varchar("destination_state", { length: 50 }),
  destinationZip: varchar("destination_zip", { length: 20 }),

  // Dates
  pickupDate: date("pickup_date"),
  pickupTime: varchar("pickup_time", { length: 20 }),
  deliveryDate: date("delivery_date"),
  deliveryTime: varchar("delivery_time", { length: 20 }),
  actualPickupTime: timestamp("actual_pickup_time"),
  actualDeliveryTime: timestamp("actual_delivery_time"),

  // Freight details
  weight: numeric("weight", { precision: 10, scale: 2 }),
  pieces: integer("pieces"),
  pallets: integer("pallets"),
  commodity: varchar("commodity", { length: 255 }),
  freightClass: varchar("freight_class", { length: 20 }),
  nmfcCode: varchar("nmfc_code", { length: 30 }),
  dimensions: varchar("dimensions", { length: 100 }),

  // Hazmat
  hazmat: boolean("hazmat").notNull().default(false),
  hazmatClass: varchar("hazmat_class", { length: 20 }),
  hazmatUnNumber: varchar("hazmat_un_number", { length: 20 }),
  hazmatPlacard: varchar("hazmat_placard", { length: 50 }),

  // Temperature
  tempControlled: boolean("temp_controlled").notNull().default(false),
  tempMin: numeric("temp_min", { precision: 5, scale: 1 }),
  tempMax: numeric("temp_max", { precision: 5, scale: 1 }),

  // Financials
  rate: numeric("rate", { precision: 10, scale: 2 }),
  miles: numeric("miles", { precision: 10, scale: 2 }),
  ratePerMile: numeric("rate_per_mile", { precision: 8, scale: 4 }),
  fuelSurchargePercent: numeric("fuel_surcharge_percent", { precision: 5, scale: 2 }),
  fuelSurchargeAmount: numeric("fuel_surcharge_amount", { precision: 10, scale: 2 }),
  accessorialCharges: numeric("accessorial_charges", { precision: 10, scale: 2 }),
  accessorialNotes: text("accessorial_notes"),
  detentionAmount: numeric("detention_amount", { precision: 10, scale: 2 }),
  detentionHours: numeric("detention_hours", { precision: 5, scale: 2 }),
  totalCharges: numeric("total_charges", { precision: 10, scale: 2 }),

  // References
  bolNumber: varchar("bol_number", { length: 80 }),
  proNumber: varchar("pro_number", { length: 80 }),
  poNumber: varchar("po_number", { length: 80 }),
  shipperRefNumber: varchar("shipper_ref_number", { length: 80 }),
  brokerMcNumber: varchar("broker_mc_number", { length: 50 }),
  brokerName: varchar("broker_name", { length: 200 }),

  // Load type
  loadType: varchar("load_type", { length: 50 }).notNull().default("FTL"),
  equipmentType: varchar("equipment_type", { length: 80 }),

  // Invoice
  invoiceNumber: varchar("invoice_number", { length: 80 }),
  invoiceStatus: varchar("invoice_status", { length: 30 }).notNull().default("pending"),
  invoicedAt: timestamp("invoiced_at"),
  paidAt: timestamp("paid_at"),

  // Documents
  bolSigned: boolean("bol_signed").notNull().default(false),
  podReceived: boolean("pod_received").notNull().default(false),
  podSignedBy: varchar("pod_signed_by", { length: 100 }),

  specialInstructions: text("special_instructions"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertLoadSchema = createInsertSchema(loadsTable).omit({ id: true, loadNumber: true, createdAt: true, updatedAt: true });
export type InsertLoad = z.infer<typeof insertLoadSchema>;
export type Load = typeof loadsTable.$inferSelect;
