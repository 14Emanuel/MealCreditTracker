import { Worker, Meal, Payment, InsertWorker, InsertMeal, InsertPayment, User, InsertUser } from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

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
  
  sessionStore: session.SessionStore;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private workers: Map<number, Worker>;
  private meals: Map<number, Meal>;
  private payments: Map<number, Payment>;
  sessionStore: session.SessionStore;
  private currentId: { [key: string]: number };

  constructor() {
    this.users = new Map();
    this.workers = new Map();
    this.meals = new Map();
    this.payments = new Map();
    this.currentId = { users: 1, workers: 1, meals: 1, payments: 1 };
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId.users++;
    const user: User = { ...insertUser, id, role: "manager" };
    this.users.set(id, user);
    return user;
  }

  async getWorkers(): Promise<Worker[]> {
    return Array.from(this.workers.values());
  }

  async getWorker(id: number): Promise<Worker | undefined> {
    return this.workers.get(id);
  }

  async createWorker(insertWorker: InsertWorker): Promise<Worker> {
    const id = this.currentId.workers++;
    const worker: Worker = { ...insertWorker, id, balance: 0 };
    this.workers.set(id, worker);
    return worker;
  }

  async updateWorkerBalance(id: number, amount: number): Promise<Worker> {
    const worker = await this.getWorker(id);
    if (!worker) throw new Error("Worker not found");
    
    const updatedWorker = { ...worker, balance: worker.balance + amount };
    this.workers.set(id, updatedWorker);
    return updatedWorker;
  }

  async getMeals(workerId?: number): Promise<Meal[]> {
    const meals = Array.from(this.meals.values());
    return workerId ? meals.filter(m => m.workerId === workerId) : meals;
  }

  async createMeal(insertMeal: InsertMeal): Promise<Meal> {
    const id = this.currentId.meals++;
    const meal: Meal = { ...insertMeal, id, date: new Date() };
    this.meals.set(id, meal);
    await this.updateWorkerBalance(insertMeal.workerId, insertMeal.cost);
    return meal;
  }

  async getPayments(workerId?: number): Promise<Payment[]> {
    const payments = Array.from(this.payments.values());
    return workerId ? payments.filter(p => p.workerId === workerId) : payments;
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = this.currentId.payments++;
    const payment: Payment = { ...insertPayment, id, date: new Date() };
    this.payments.set(id, payment);
    await this.updateWorkerBalance(insertPayment.workerId, -insertPayment.amount);
    return payment;
  }
}

export const storage = new MemStorage();
