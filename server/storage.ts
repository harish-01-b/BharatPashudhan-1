import { type DetectionResult, type InsertDetectionResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getDetectionResults(): Promise<DetectionResult[]>;
  createDetectionResult(result: InsertDetectionResult): Promise<DetectionResult>;
  deleteAllDetectionResults(): Promise<void>;
}

export class MemStorage implements IStorage {
  private detectionResults: Map<string, DetectionResult>;

  constructor() {
    this.detectionResults = new Map();
  }

  async getDetectionResults(): Promise<DetectionResult[]> {
    return Array.from(this.detectionResults.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createDetectionResult(insertResult: InsertDetectionResult): Promise<DetectionResult> {
    const id = randomUUID();
    const result: DetectionResult = {
      ...insertResult,
      id,
      createdAt: new Date(),
    };
    this.detectionResults.set(id, result);
    return result;
  }

  async deleteAllDetectionResults(): Promise<void> {
    this.detectionResults.clear();
  }
}

export const storage = new MemStorage();
