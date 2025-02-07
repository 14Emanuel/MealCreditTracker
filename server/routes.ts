import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertWorkerSchema, insertMealSchema, insertPaymentSchema, insertSubscriptionPaymentSchema } from "@shared/schema";
import { MpesaService } from "./services/mpesa";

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

  // Subscription endpoints
  app.post("/api/subscribe", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    const parsed = insertSubscriptionPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(parsed.error);
    }

    try {
      // Create pending payment record
      const payment = await storage.createSubscriptionPayment({
        ...parsed.data,
        userId: req.user.id,
      });

      // Initiate STK Push
      const { merchantRequestId, checkoutRequestId } = await MpesaService.initiateSTKPush(
        parsed.data.phoneNumber,
        100 // KSH 100 for weekly subscription
      );

      res.status(200).json({ merchantRequestId, checkoutRequestId });
    } catch (error) {
      console.error("Subscription error:", error);
      res.status(500).json({ message: "Failed to initiate subscription payment" });
    }
  });

  app.post("/api/mpesa/callback", async (req, res) => {
    const { Body } = req.body;
    const { stkCallback } = Body;

    const merchantRequestId = stkCallback.MerchantRequestID;
    const resultCode = stkCallback.ResultCode;

    try {
      if (resultCode === 0) {
        const payment = await storage.updateSubscriptionPayment(
          merchantRequestId,
          "completed",
          stkCallback.CallbackMetadata.Item.find(item => item.Name === "MpesaReceiptNumber").Value
        );

        await storage.activateSubscription(payment.userId);
      } else {
        await storage.updateSubscriptionPayment(merchantRequestId, "failed");
      }

      res.status(200).json({ message: "Callback processed" });
    } catch (error) {
      console.error("Callback processing error:", error);
      res.status(500).json({ message: "Failed to process callback" });
    }
  });

  app.get("/api/subscription/status", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    const isActive = await storage.getActiveSubscription(req.user.id);
    res.json({ isActive });
  });

  const httpServer = createServer(app);
  return httpServer;
}