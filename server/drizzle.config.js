import { pgTable } from "drizzle-orm/pg-core";

export default {
  schema: "./src/db/schema.js",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
};
