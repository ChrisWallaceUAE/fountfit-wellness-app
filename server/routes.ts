import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateDailyPlan, generateCoachResponse } from "./services/openai";
import { insertUserSchema, insertChatMessageSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(parseInt(req.params.id));
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const updates = req.body;
      const user = await storage.updateUser(userId, updates);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // Generate daily plan
  app.post("/api/plans/generate", async (req, res) => {
    try {
      const { userId, date } = req.body;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if plan already exists for this date
      const existingPlan = await storage.getDailyPlan(userId, date);
      if (existingPlan) {
        return res.json(existingPlan);
      }

      // Generate new plan using OpenAI
      const aiPlan = await generateDailyPlan(user.goal, user.preferences, user.name);
      
      const plan = await storage.createDailyPlan({
        userId,
        date,
        plan: aiPlan,
        completed: false,
        completionPercentage: 0
      });

      res.json(plan);
    } catch (error) {
      console.error("Plan generation error:", error);
      res.status(500).json({ error: "Failed to generate daily plan" });
    }
  });

  // Get daily plan
  app.get("/api/plans/:userId/:date", async (req, res) => {
    try {
      const { userId, date } = req.params;
      const plan = await storage.getDailyPlan(parseInt(userId), date);
      
      if (!plan) {
        return res.status(404).json({ error: "Plan not found" });
      }
      
      res.json(plan);
    } catch (error) {
      res.status(500).json({ error: "Failed to get daily plan" });
    }
  });

  // Update plan completion
  app.patch("/api/plans/:id", async (req, res) => {
    try {
      const planId = parseInt(req.params.id);
      const updates = req.body;
      const plan = await storage.updateDailyPlan(planId, updates);
      
      if (!plan) {
        return res.status(404).json({ error: "Plan not found" });
      }
      
      res.json(plan);
    } catch (error) {
      res.status(500).json({ error: "Failed to update plan" });
    }
  });

  // Get user plans (for progress tracking)
  app.get("/api/users/:id/plans", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const plans = await storage.getUserPlans(userId, limit);
      res.json(plans);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user plans" });
    }
  });

  // Habit completion routes
  app.post("/api/habits/complete", async (req, res) => {
    try {
      const { userId, planId, category, habitName, completed } = req.body;
      
      const completion = await storage.createHabitCompletion({
        userId,
        planId,
        category,
        habitName,
        completed,
        completedAt: completed ? new Date() : null
      });
      
      res.json(completion);
    } catch (error) {
      res.status(500).json({ error: "Failed to record habit completion" });
    }
  });

  // Get habit completions for a date
  app.get("/api/habits/:userId/:date", async (req, res) => {
    try {
      const { userId, date } = req.params;
      const completions = await storage.getHabitCompletions(parseInt(userId), date);
      res.json(completions);
    } catch (error) {
      res.status(500).json({ error: "Failed to get habit completions" });
    }
  });

  // Chat routes
  app.get("/api/chat/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const messages = await storage.getChatMessages(userId, limit);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to get chat messages" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { userId, message, sender } = insertChatMessageSchema.parse(req.body);
      
      // Save user message
      const userMessage = await storage.createChatMessage({
        userId,
        message,
        sender
      });

      if (sender === "user") {
        // Generate AI response
        const user = await storage.getUser(userId);
        if (user) {
          const recentPlans = await storage.getUserPlans(userId, 3);
          const aiResponse = await generateCoachResponse(message, {
            name: user.name,
            goal: user.goal,
            recentPlans
          });

          // Save AI response
          const aiMessage = await storage.createChatMessage({
            userId,
            message: aiResponse,
            sender: "ai"
          });

          res.json({ userMessage, aiMessage });
        } else {
          res.json({ userMessage });
        }
      } else {
        res.json({ userMessage });
      }
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
