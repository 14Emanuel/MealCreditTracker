import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertWorkerSchema, insertMealSchema, insertPaymentSchema } from "@shared/schema";

export function registerRoutes(app: Express): Server {
  setupAuth(app);

  // Workers
  app.get("/api/workers", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const workers = await storage.getWorkers();
    res.json(workers);
  });

  app.post("/api/workers", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const parsed = insertWorkerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(parsed.error);
    }
    
    const worker = await storage.createWorker(parsed.data);
    res.status(201).json(worker);
  });

  // Meals
  app.get("/api/meals", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const workerId = req.query.workerId ? Number(req.query.workerId) : undefined;
    const meals = await storage.getMeals(workerId);
    res.json(meals);
  });

  app.post("/api/meals", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const parsed = insertMealSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(parsed.error);
    }
    
    const meal = await storage.createMeal(parsed.data);
    res.status(201).json(meal);
  });

  // Payments
  app.get("/api/payments", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const workerId = req.query.workerId ? Number(req.query.workerId) : undefined;
    const payments = await storage.getPayments(workerId);
    res.json(payments);
  });

  app.post("/api/payments", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const parsed = insertPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(parsed.error);
    }
    
    const payment = await storage.createPayment(parsed.data);
    res.status(201).json(payment);
  });

  const httpServer = createServer(app);
  return httpServer;
}
