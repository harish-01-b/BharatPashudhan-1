import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const detectionResults = pgTable("detection_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  imageUrl: text("image_url").notNull(),
  fileName: text("file_name").notNull(),
  fileSize: real("file_size").notNull(),
  detected: boolean("detected").notNull(),
  confidence: real("confidence").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDetectionResultSchema = createInsertSchema(detectionResults).omit({
  id: true,
  createdAt: true,
});

export type InsertDetectionResult = z.infer<typeof insertDetectionResultSchema>;
export type DetectionResult = typeof detectionResults.$inferSelect;
