import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDetectionResultSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all detection results
  app.get("/api/detection-results", async (req, res) => {
    try {
      const results = await storage.getDetectionResults();
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch detection results" });
    }
  });

  // Create new detection result
  app.post("/api/detection-results", async (req, res) => {
    try {
      const validatedData = insertDetectionResultSchema.parse(req.body);
      const result = await storage.createDetectionResult(validatedData);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create detection result" });
      }
    }
  });

  // Clear all detection results
  app.delete("/api/detection-results", async (req, res) => {
    try {
      await storage.deleteAllDetectionResults();
      res.json({ message: "All detection results cleared" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear detection results" });
    }
  });

  // Placeholder cow detection endpoint
  app.post("/api/detect-cow", async (req, res) => {
    try {
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
      
      // Placeholder logic - randomly determine if cow is detected
      const confidence = Math.random();
      const detected = confidence > 0.3; // 70% chance of detection
      
      const result = {
        detected,
        confidence: detected ? (0.7 + Math.random() * 0.3) : (Math.random() * 0.3),
        message: detected ? "Cow Detected" : "No Cow Detected",
      };
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Detection failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
