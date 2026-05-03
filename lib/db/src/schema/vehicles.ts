import { pgTable, serial, text, boolean, integer, timestamp, varchar, numeric, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vehiclesTable = pgTable("vehicles", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id"),
  driverId: integer("driver_id"),

  // Identification
  make: varchar("make", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  year: integer("year").notNull(),
  vin: varchar("vin", { length: 50 }).notNull().unique(),
  licensePlate: varchar("license_plate", { length: 50 }).notNull(),
  licensePlateState: varchar("license_plate_state", { length: 50 }),
  color: varchar("color", { length: 50 }),
  truckType: varchar("truck_type", { length: 100 }),
  unitNumber: varchar("unit_number", { length: 50 }),

  // DOT / FMCSA
  usdotNumber: varchar("usdot_number", { length: 20 }),
  mcNumber: varchar("mc_number", { length: 20 }),
  axles: integer("axles"),
  grossWeight: integer("gross_weight"),
  grossVehicleWeight: integer("gross_vehicle_weight"),

  // Engine / Fuel
  fuelType: varchar("fuel_type", { length: 50 }),
  engineHours: integer("engine_hours"),
  currentMileage: integer("current_mileage"),

  // Status
  status: varchar("status", { length: 50 }).notNull().default("active"),

  // Inspections & Compliance
  annualInspectionDue: date("annual_inspection_due"),
  lastInspection: date("last_inspection"),
  lastInspectionState: varchar("last_inspection_state", { length: 50 }),
  registrationExpiry: date("registration_expiry"),
  insuranceExpiry: date("insurance_expiry"),
  insurancePolicyNumber: varchar("insurance_policy_number", { length: 100 }),
  insuranceCarrier: varchar("insurance_carrier", { length: 100 }),
  insuranceCoverageAmount: numeric("insurance_coverage_amount", { precision: 12, scale: 2 }),
  emissionsExpiry: date("emissions_expiry"),
  ifta: boolean("ifta").notNull().default(true),
  iftaDecalNumber: varchar("ifta_decal_number", { length: 50 }),

  // Preventive Maintenance
  nextPmDue: date("next_pm_due"),
  nextPmOdometer: integer("next_pm_odometer"),
  lastOilChange: date("last_oil_change"),
  lastTireRotation: date("last_tire_rotation"),

  // ELD / Telematics
  eldDeviceId: varchar("eld_device_id", { length: 100 }),
  eldProvider: varchar("eld_provider", { length: 80 }),
  fuelCardNumber: varchar("fuel_card_number", { length: 50 }),

  // Location
  currentLat: numeric("current_lat", { precision: 10, scale: 7 }),
  currentLng: numeric("current_lng", { precision: 10, scale: 7 }),
  lastLocationUpdate: timestamp("last_location_update"),

  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertVehicleSchema = createInsertSchema(vehiclesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehiclesTable.$inferSelect;
