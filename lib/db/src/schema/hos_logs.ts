import { pgTable, serial, integer, timestamp, varchar, numeric, boolean, text, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const hosLogsTable = pgTable("hos_logs", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull(),
  vehicleId: integer("vehicle_id"),
  logDate: date("log_date").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("off_duty"),
  cycleType: varchar("cycle_type", { length: 20 }).notNull().default("70hr_8day"),
  shiftStartTime: timestamp("shift_start_time"),
  drivingMinutes: integer("driving_minutes").notNull().default(0),
  onDutyMinutes: integer("on_duty_minutes").notNull().default(0),
  sleeperMinutes: integer("sleeper_minutes").notNull().default(0),
  offDutyMinutes: integer("off_duty_minutes").notNull().default(0),
  remainingDrivingMinutes: integer("remaining_driving_minutes").notNull().default(660),
  remainingOnDutyMinutes: integer("remaining_on_duty_minutes").notNull().default(840),
  cycle70hrUsed: integer("cycle_70hr_used").notNull().default(0),
  hasViolation: boolean("has_violation").notNull().default(false),
  violationDetails: text("violation_details"),
  eldDeviceId: varchar("eld_device_id", { length: 100 }),
  startOdometer: integer("start_odometer"),
  endOdometer: integer("end_odometer"),
  startLat: numeric("start_lat", { precision: 10, scale: 7 }),
  startLng: numeric("start_lng", { precision: 10, scale: 7 }),
  coDriverId: integer("co_driver_id"),
  certifiedAt: timestamp("certified_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertHosLogSchema = createInsertSchema(hosLogsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertHosLog = z.infer<typeof insertHosLogSchema>;
export type HosLog = typeof hosLogsTable.$inferSelect;
