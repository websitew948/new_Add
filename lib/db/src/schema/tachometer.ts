import { pgTable, serial, integer, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tachometerReadingsTable = pgTable("tachometer_readings", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id").notNull(),
  driverId: integer("driver_id"),
  loadId: integer("load_id"),
  odometer: numeric("odometer", { precision: 12, scale: 2 }).notNull(),
  engineHours: numeric("engine_hours", { precision: 10, scale: 2 }),
  fuelLevel: numeric("fuel_level", { precision: 5, scale: 2 }),
  speed: numeric("speed", { precision: 6, scale: 2 }),
  rpm: numeric("rpm", { precision: 6, scale: 2 }),
  engineTemp: numeric("engine_temp", { precision: 6, scale: 2 }),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
});

export const insertTachometerReadingSchema = createInsertSchema(tachometerReadingsTable).omit({ id: true, recordedAt: true });
export type InsertTachometerReading = z.infer<typeof insertTachometerReadingSchema>;
export type TachometerReading = typeof tachometerReadingsTable.$inferSelect;
