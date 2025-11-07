import { drizzle } from "drizzle-orm/node-postgres";
import pkg from "pg";
import { ENV } from "../config/env.js";

const { Pool } = pkg;

console.log("Db Url:", ENV.DATABASE_URL);

const pool = new Pool({
  connectionString: ENV.DATABASE_URL,
  ssl: { require: true, rejectUnauthorized: false },
});

pool.on("connect", () => console.log("✅ Connected to Neon PostgreSQL"));
pool.on("error", (err) => console.error("❌ PostgreSQL connection error:", err));

export const db = drizzle(pool);

(async () => {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log("⏱ DB Time:", result.rows[0].now);
  } catch (err) {
    console.error("❌ Database connection failed:", err.message);
  }
})();
