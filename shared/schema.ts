import { pgTable, text, serial, integer, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("manager"),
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

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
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

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertWorker = z.infer<typeof insertWorkerSchema>;
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

export type User = typeof users.$inferSelect;
export type Worker = typeof workers.$inferSelect;
export type Meal = typeof meals.$inferSelect;
export type Payment = typeof payments.$inferSelect;
