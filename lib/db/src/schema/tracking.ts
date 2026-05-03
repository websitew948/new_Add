import { pgTable, serial, integer, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const trackingEventsTable = pgTable("tracking_events", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id").notNull(),
  driverId: integer("driver_id"),
  latitude: numeric("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: numeric("longitude", { precision: 10, scale: 7 }).notNull(),
  speed: numeric("speed", { precision: 6, scale: 2 }),
  heading: numeric("heading", { precision: 6, scale: 2 }),
  altitude: numeric("altitude", { precision: 8, scale: 2 }),
  accuracy: numeric("accuracy", { precision: 8, scale: 2 }),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertTrackingEventSchema = createInsertSchema(trackingEventsTable).omit({ id: true, timestamp: true });
export type InsertTrackingEvent = z.infer<typeof insertTrackingEventSchema>;
export type TrackingEvent = typeof trackingEventsTable.$inferSelect;
