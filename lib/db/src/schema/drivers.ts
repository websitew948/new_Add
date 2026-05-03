import { pgTable, serial, text, boolean, integer, timestamp, varchar, date, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const driversTable = pgTable("drivers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  companyId: integer("company_id"),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 255 }),

  // CDL Info
  licenseNumber: varchar("license_number", { length: 100 }).notNull(),
  licenseClass: varchar("license_class", { length: 20 }).notNull(),
  licenseState: varchar("license_state", { length: 50 }),
  licenseExpiry: date("license_expiry"),
  cdlEndorsements: varchar("cdl_endorsements", { length: 20 }),

  // Personal
  dateOfBirth: date("date_of_birth"),
  ssn: varchar("ssn", { length: 11 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 50 }),
  zip: varchar("zip", { length: 20 }),

  // Employment
  hireDate: date("hire_date"),
  terminationDate: date("termination_date"),
  payType: varchar("pay_type", { length: 30 }).notNull().default("per_mile"),
  payRate: numeric("pay_rate", { precision: 8, scale: 4 }),
  teamDriver: boolean("team_driver").notNull().default(false),

  // DOT Compliance
  medicalCardExpiry: date("medical_card_expiry"),
  dotPhysicalDate: date("dot_physical_date"),
  drugTestDate: date("drug_test_date"),
  drugTestExpiry: date("drug_test_expiry"),
  drugTestStatus: varchar("drug_test_status", { length: 30 }).notNull().default("clear"),
  alcoholTestDate: date("alcohol_test_date"),
  backgroundCheckDate: date("background_check_date"),
  backgroundCheckStatus: varchar("background_check_status", { length: 30 }).notNull().default("clear"),
  mvrCheckDate: date("mvr_check_date"),
  mvrStatus: varchar("mvr_status", { length: 30 }).notNull().default("clear"),
  pspScore: integer("psp_score"),

  // Certifications
  hazmatCertified: boolean("hazmat_certified").notNull().default(false),
  hazmatExpiry: date("hazmat_expiry"),
  twicCard: boolean("twic_card").notNull().default(false),
  twicExpiry: date("twic_expiry"),
  tankerEndorsement: boolean("tanker_endorsement").notNull().default(false),
  doublesTriples: boolean("doubles_triples").notNull().default(false),
  passengerEndorsement: boolean("passenger_endorsement").notNull().default(false),
  schoolBusEndorsement: boolean("school_bus_endorsement").notNull().default(false),

  // Emergency Contact
  emergencyContactName: varchar("emergency_contact_name", { length: 100 }),
  emergencyContactPhone: varchar("emergency_contact_phone", { length: 50 }),
  emergencyContactRelation: varchar("emergency_contact_relation", { length: 50 }),

  // Biometrics
  hasFaceId: boolean("has_face_id").notNull().default(false),
  hasFingerprint: boolean("has_fingerprint").notNull().default(false),
  faceIdData: text("face_id_data"),
  fingerprintData: text("fingerprint_data"),
  photoUrl: text("photo_url"),

  status: varchar("status", { length: 50 }).notNull().default("active"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDriverSchema = createInsertSchema(driversTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type Driver = typeof driversTable.$inferSelect;
