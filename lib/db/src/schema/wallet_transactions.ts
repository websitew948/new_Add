import { pgTable, serial, text, numeric, integer, timestamp, varchar } from "drizzle-orm/pg-core";

export const walletTransactionsTable = pgTable("wallet_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: varchar("type", { length: 20 }).notNull(),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  fromName: text("from_name"),
  toName: text("to_name"),
  toCode: text("to_code"),
  description: text("description"),
  category: varchar("category", { length: 50 }).default("transfer"),
  referenceId: text("reference_id"),
  balanceBefore: numeric("balance_before", { precision: 15, scale: 2 }),
  balanceAfter: numeric("balance_after", { precision: 15, scale: 2 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const walletBalancesTable = pgTable("wallet_balances", {
  userId: integer("user_id").primaryKey(),
  balance: numeric("balance", { precision: 15, scale: 2 }).notNull().default("0"),
  code: varchar("code", { length: 10 }).notNull(),
  pin: varchar("pin", { length: 10 }).notNull().default("1234"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type WalletTransaction = typeof walletTransactionsTable.$inferSelect;
export type WalletBalance = typeof walletBalancesTable.$inferSelect;
