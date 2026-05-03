import { pgTable, serial, text, numeric, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const escrowContractsTable = pgTable("escrow_contracts", {
  id: text("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  senderName: text("sender_name").notNull(),
  receiverCode: text("receiver_code").notNull(),
  receiverId: integer("receiver_id"),
  receiverName: text("receiver_name"),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  description: text("description").notNull(),
  loadId: integer("load_id"),
  status: text("status").notNull().default("pending"),
  expiresAt: timestamp("expires_at").notNull(),
  senderConfirmed: boolean("sender_confirmed").notNull().default(false),
  receiverConfirmed: boolean("receiver_confirmed").notNull().default(false),
  releasedAt: timestamp("released_at"),
  cancelledAt: timestamp("cancelled_at"),
  disputeReason: text("dispute_reason"),
  adminReleasedTo: text("admin_released_to"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type EscrowContract = typeof escrowContractsTable.$inferSelect;
