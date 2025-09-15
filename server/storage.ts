import { detectionResults, type DetectionResult, type InsertDetectionResult } from "@shared/schema";
import { db } from "./db";
import { desc } from "drizzle-orm";

export interface IStorage {
  getDetectionResults(): Promise<DetectionResult[]>;
  createDetectionResult(result: InsertDetectionResult): Promise<DetectionResult>;
  deleteAllDetectionResults(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getDetectionResults(): Promise<DetectionResult[]> {
    return await db.select().from(detectionResults).orderBy(desc(detectionResults.createdAt));
  }

  async createDetectionResult(result: InsertDetectionResult): Promise<DetectionResult> {
    const [created] = await db
      .insert(detectionResults)
      .values(result)
      .returning();
    return created;
  }

  async deleteAllDetectionResults(): Promise<void> {
    await db.delete(detectionResults);
  }

}

export const storage = new DatabaseStorage();
