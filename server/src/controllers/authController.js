import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../config/db.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { ENV } from "../config/env.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

const generateToken = (user) => {
  return jwt.sign({ id: user.id, username: user.username }, ENV.JWT_SECRET, { expiresIn: "1d" });
};

export const register = async (req, res) => {
  let { name, username, password } = req.body;

  if (!name || !username || !password) {
    throw new ApiError(400, "Name, username, and password are required");
  }

  username = '@' + username.replace(/\s+/g, '');

  let existing = await db.select().from(users).where(eq(users.username, username));
  if (existing.length > 0) {
    const randomNum = Math.floor(Math.random() * 1000);
    username = '@' + name.replace(/\s+/g, '') + randomNum;
  }

  const hashed = await bcrypt.hash(password, 10);

  // Insert user
  const [newUser] = await db.insert(users).values({
    name,
    username,
    password: hashed,
  }).returning();

  // Generate JWT
  const token = generateToken(newUser);

  // Return token + user info
  res.status(201).json(
    ApiResponse.success(
      { user: { id: newUser.id, name: newUser.name, username: newUser.username }, token },
      "User registered and logged in",
      201
    )
  );
};

export const login = async (req, res) => {
  let { username, password } = req.body;

  if (!username || !password) {
    throw new ApiError(400, "Username and password are required");
  }

  // Ensure username starts with @
  if (!username.startsWith('@')) {
    username = '@' + username;
  }

  // Find user
  const result = await db.select().from(users).where(eq(users.username, username));
  const user = result[0];
  if (!user) throw new ApiError(404, "User not found");

  // Verify password
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new ApiError(400, "Invalid credentials");

  // Generate token
  const token = generateToken(user);

  res.json(
    ApiResponse.success(
      { user: { id: user.id, name: user.name, username: user.username }, token },
      "Login successful"
    )
  );
};
