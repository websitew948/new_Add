import { pgTable, serial, integer, timestamp, varchar, boolean, text, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dvirReportsTable = pgTable("dvir_reports", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id").notNull(),
  driverId: integer("driver_id").notNull(),
  reportNumber: varchar("report_number", { length: 50 }).notNull().unique(),
  reportType: varchar("report_type", { length: 20 }).notNull().default("pre_trip"),
  reportDate: date("report_date").notNull(),
  odometer: integer("odometer"),
  status: varchar("status", { length: 30 }).notNull().default("satisfactory"),
  defectFound: boolean("defect_found").notNull().default(false),
  defects: text("defects"),
  brakesOk: boolean("brakes_ok").notNull().default(true),
  steeringOk: boolean("steering_ok").notNull().default(true),
  lightsOk: boolean("lights_ok").notNull().default(true),
  tiresOk: boolean("tires_ok").notNull().default(true),
  wipersBladesOk: boolean("wipers_blades_ok").notNull().default(true),
  mirrorsOk: boolean("mirrors_ok").notNull().default(true),
  hornOk: boolean("horn_ok").notNull().default(true),
  emergencyEquipmentOk: boolean("emergency_equipment_ok").notNull().default(true),
  couplingDevicesOk: boolean("coupling_devices_ok").notNull().default(true),
  wheelsRimsOk: boolean("wheels_rims_ok").notNull().default(true),
  exhausSystemOk: boolean("exhaust_system_ok").notNull().default(true),
  fuelSystemOk: boolean("fuel_system_ok").notNull().default(true),
  heaterDefrosterOk: boolean("heater_defroster_ok").notNull().default(true),
  engineOk: boolean("engine_ok").notNull().default(true),
  trailerId: integer("trailer_id"),
  trailerBrakesOk: boolean("trailer_brakes_ok"),
  trailerLightsOk: boolean("trailer_lights_ok"),
  trailerTiresOk: boolean("trailer_tires_ok"),
  trailerCouplingOk: boolean("trailer_coupling_ok"),
  driverSignature: varchar("driver_signature", { length: 255 }),
  mechanicSignature: varchar("mechanic_signature", { length: 255 }),
  mechanicName: varchar("mechanic_name", { length: 100 }),
  repairDate: date("repair_date"),
  repairNotes: text("repair_notes"),
  conditionSatisfied: boolean("condition_satisfied"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDvirReportSchema = createInsertSchema(dvirReportsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDvirReport = z.infer<typeof insertDvirReportSchema>;
export type DvirReport = typeof dvirReportsTable.$inferSelect;
