import { Worker, Meal, Payment, InsertWorker, InsertMeal, InsertPayment, User, InsertUser, workers, meals, payments, users } from "@shared/schema";
import { db } from "./db";
import { eq, and, gte } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";
import { subscriptionPayments, type SubscriptionPayment, type InsertSubscriptionPayment } from "@shared/schema";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getWorkers(): Promise<Worker[]>;
  getWorker(id: number): Promise<Worker | undefined>;
  createWorker(worker: InsertWorker): Promise<Worker>;
  updateWorkerBalance(id: number, amount: number): Promise<Worker>;

  getMeals(workerId?: number): Promise<Meal[]>;
  createMeal(meal: InsertMeal): Promise<Meal>;

  getPayments(workerId?: number): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;

  sessionStore: session.Store;

  // Subscription methods
  createSubscriptionPayment(payment: InsertSubscriptionPayment): Promise<SubscriptionPayment>;
  updateSubscriptionPayment(id: number, status: string, receiptNumber?: string): Promise<SubscriptionPayment>;
  getActiveSubscription(userId: number): Promise<boolean>;
  activateSubscription(userId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getWorkers(): Promise<Worker[]> {
    return await db.select().from(workers);
  }

  async getWorker(id: number): Promise<Worker | undefined> {
    const [worker] = await db.select().from(workers).where(eq(workers.id, id));
    return worker;
  }

  async createWorker(insertWorker: InsertWorker): Promise<Worker> {
    const [worker] = await db.insert(workers).values(insertWorker).returning();
    return worker;
  }

  async updateWorkerBalance(id: number, amount: number): Promise<Worker> {
    const worker = await this.getWorker(id);
    if (!worker) throw new Error("Worker not found");

    const [updatedWorker] = await db
      .update(workers)
      .set({ balance: worker.balance + amount })
      .where(eq(workers.id, id))
      .returning();

    return updatedWorker;
  }

  async getMeals(workerId?: number): Promise<Meal[]> {
    const query = db.select().from(meals);
    if (workerId !== undefined) {
      query.where(eq(meals.workerId, workerId));
    }
    return await query;
  }

  async createMeal(insertMeal: InsertMeal): Promise<Meal> {
    const [meal] = await db.insert(meals).values(insertMeal).returning();
    await this.updateWorkerBalance(insertMeal.workerId, insertMeal.cost);
    return meal;
  }

  async getPayments(workerId?: number): Promise<Payment[]> {
    const query = db.select().from(payments);
    if (workerId !== undefined) {
      query.where(eq(payments.workerId, workerId));
    }
    return await query;
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(insertPayment).returning();
    await this.updateWorkerBalance(insertPayment.workerId, -insertPayment.amount);
    return payment;
  }

  async createSubscriptionPayment(insertPayment: InsertSubscriptionPayment): Promise<SubscriptionPayment> {
    const [payment] = await db.insert(subscriptionPayments)
      .values(insertPayment)
      .returning();
    return payment;
  }

  async updateSubscriptionPayment(
    id: number,
    status: string,
    receiptNumber?: string
  ): Promise<SubscriptionPayment> {
    const [payment] = await db.update(subscriptionPayments)
      .set({ 
        status,
        ...(receiptNumber && { mpesaReceiptNumber: receiptNumber })
      })
      .where(eq(subscriptionPayments.id, id))
      .returning();
    return payment;
  }

  async getActiveSubscription(userId: number): Promise<boolean> {
    const [user] = await db.select()
      .from(users)
      .where(
        and(
          eq(users.id, userId),
          eq(users.isSubscribed, true),
          gte(users.subscriptionEndDate, new Date())
        )
      );
    return !!user;
  }

  async activateSubscription(userId: number): Promise<void> {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7); // 1 week subscription

    await db.update(users)
      .set({ 
        isSubscribed: true,
        subscriptionEndDate: endDate
      })
      .where(eq(users.id, userId));
  }
}

export const storage = new DatabaseStorage();