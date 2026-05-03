import { pgTable, serial, integer, timestamp, varchar, numeric, text, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const maintenanceOrdersTable = pgTable("maintenance_orders", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id").notNull(),
  workOrderNumber: varchar("work_order_number", { length: 50 }).notNull().unique(),
  type: varchar("type", { length: 80 }).notNull(),
  status: varchar("status", { length: 30 }).notNull().default("scheduled"),
  priority: varchar("priority", { length: 20 }).notNull().default("normal"),
  scheduledDate: date("scheduled_date"),
  completedDate: date("completed_date"),
  odometerAtService: integer("odometer_at_service"),
  nextServiceOdometer: integer("next_service_odometer"),
  nextServiceDate: date("next_service_date"),
  description: text("description"),
  partsUsed: text("parts_used"),
  laborHours: numeric("labor_hours", { precision: 5, scale: 2 }),
  partsCost: numeric("parts_cost", { precision: 10, scale: 2 }),
  laborCost: numeric("labor_cost", { precision: 10, scale: 2 }),
  totalCost: numeric("total_cost", { precision: 10, scale: 2 }),
  shopName: varchar("shop_name", { length: 200 }),
  technicianName: varchar("technician_name", { length: 100 }),
  invoiceNumber: varchar("invoice_number", { length: 100 }),
  dotInspection: varchar("dot_inspection", { length: 10 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertMaintenanceOrderSchema = createInsertSchema(maintenanceOrdersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMaintenanceOrder = z.infer<typeof insertMaintenanceOrderSchema>;
export type MaintenanceOrder = typeof maintenanceOrdersTable.$inferSelect;
