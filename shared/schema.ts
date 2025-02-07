import { pgTable, text, serial, integer, timestamp, doublePrecision, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("manager"),
  isSubscribed: boolean("is_subscribed").notNull().default(false),
  subscriptionEndDate: timestamp("subscription_end_date"),
  phoneNumber: text("phone_number"),
});

export const workers = pgTable("workers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  employeeId: text("employee_id").notNull().unique(),
  balance: doublePrecision("balance").notNull().default(0),
});

export const meals = pgTable("meals", {
  id: serial("id").primaryKey(),
  workerId: integer("worker_id").notNull(),
  date: timestamp("date").notNull().defaultNow(),
  cost: doublePrecision("cost").notNull(),
  type: text("type").notNull(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  workerId: integer("worker_id").notNull(),
  amount: doublePrecision("amount").notNull(),
  date: timestamp("date").notNull().defaultNow(),
});

export const subscriptionPayments = pgTable("subscription_payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: doublePrecision("amount").notNull(),
  mpesaReceiptNumber: text("mpesa_receipt_number"),
  phoneNumber: text("phone_number").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).extend({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phoneNumber: z.string().regex(/^254\d{9}$/, "Phone number must be in format 254XXXXXXXXX"),
});

export const insertWorkerSchema = createInsertSchema(workers).pick({
  name: true,
  employeeId: true,
});

export const insertMealSchema = createInsertSchema(meals).pick({
  workerId: true,
  cost: true,
  type: true,
});

export const insertPaymentSchema = createInsertSchema(payments).pick({
  workerId: true,
  amount: true,
});

export const insertSubscriptionPaymentSchema = createInsertSchema(subscriptionPayments).pick({
  userId: true,
  amount: true,
  phoneNumber: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertWorker = z.infer<typeof insertWorkerSchema>;
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertSubscriptionPayment = z.infer<typeof insertSubscriptionPaymentSchema>;

export type User = typeof users.$inferSelect;
export type Worker = typeof workers.$inferSelect;
export type Meal = typeof meals.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type SubscriptionPayment = typeof subscriptionPayments.$inferSelect;