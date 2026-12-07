import { pgTable, text, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const crewsTable = pgTable("daycomic_crews", {
  code: text("code").primaryKey(),
  name: text("name").notNull(),
  isDemo: boolean("is_demo").notNull().default(false),
  data: jsonb("data").notNull(),
});
export const insertCrewSchema = createInsertSchema(crewsTable);
export type CrewRecord = typeof crewsTable.$inferSelect;
