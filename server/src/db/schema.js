import { pgTable, serial, varchar, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";

// Users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  username: varchar("username", { length: 50 }).notNull().unique(), // @ included
  password: text("password").notNull(),
});

// Friendships
export const friendships = pgTable("friendships", {
  id: serial("id").primaryKey(),
  requester_id: integer("requester_id").notNull().references(() => users.id),
  receiver_id: integer("receiver_id").notNull().references(() => users.id),
  status: varchar("status", { length: 20 }).default("pending"),
  created_at: timestamp("created_at").defaultNow(),
});

// Rooms / Groups
export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  owner_id: integer("owner_id").notNull().references(() => users.id),
  created_at: timestamp("created_at").defaultNow(),
});

// Room Members
export const room_members = pgTable("room_members", {
  id: serial("id").primaryKey(),
  room_id: integer("room_id").notNull().references(() => rooms.id),
  user_id: integer("user_id").notNull().references(() => users.id),
  joined_at: timestamp("joined_at").defaultNow(),
});

// Messages
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  sender_id: integer("sender_id").notNull().references(() => users.id),
  receiver_id: integer("receiver_id"),
  room_id: integer("room_id"),
  content: text("content").notNull(),
  created_at: timestamp("created_at").defaultNow(),
  read_at: timestamp("read_at").default(null),
});
