import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, timestamp, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const detectionResults = pgTable("detection_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  imageData: text("image_data").notNull(), // Base64 encoded image data
  fileName: text("file_name").notNull(),
  fileSize: real("file_size").notNull(),
  mimeType: text("mime_type").notNull(),
  detected: boolean("detected").notNull(),
  confidence: real("confidence").notNull(),
  message: text("message").notNull(),
  metadata: json("metadata").$type<{
    location?: { latitude: number; longitude: number; };
    timestamp: string;
    cameraSettings?: {
      width?: number;
      height?: number;
      orientation?: number;
    };
    breed?: string;
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDetectionResultSchema = createInsertSchema(detectionResults).omit({
  id: true,
  createdAt: true,
}).extend({
  metadata: z.object({
    location: z.object({
      latitude: z.number(),
      longitude: z.number(),
    }).optional(),
    timestamp: z.string(),
    cameraSettings: z.object({
      width: z.number().optional(),
      height: z.number().optional(),
      orientation: z.number().optional(),
    }).optional(),
    breed: z.string().optional(),
  }).optional(),
});

export type InsertDetectionResult = z.infer<typeof insertDetectionResultSchema>;
export type DetectionResult = typeof detectionResults.$inferSelect;
