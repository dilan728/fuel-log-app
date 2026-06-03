import { pgTable, text, integer, timestamp, uuid } from "drizzle-orm/pg-core";

export const meals = pgTable("meals", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  calories: integer("calories").notNull(),
  protein: integer("protein").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const goals = pgTable("goals", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().unique(),
  calories: integer("calories").notNull().default(2000),
  protein: integer("protein").notNull().default(150),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
