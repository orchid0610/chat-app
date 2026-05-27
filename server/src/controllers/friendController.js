import { db } from "../config/db.js";
import { friendships, users } from "../db/schema.js";
import { eq, or } from "drizzle-orm";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

// Send friend request
export const sendFriendRequest = async (req, res) => {
  const { username } = req.body;
  const requesterId = req.user.id;

  const result = await db.select().from(users).where(eq(users.username, username));
  const receiver = result[0];
  if (!receiver) throw new ApiError(404, "User not found");

  if (receiver.id === requesterId) throw new ApiError(400, "Cannot friend yourself");

  const existing = await db.select()
    .from(friendships)
    .where(
      or(
        eq(friendships.requester_id, requesterId) && eq(friendships.receiver_id, receiver.id),
        eq(friendships.requester_id, receiver.id) && eq(friendships.receiver_id, requesterId)
      )
    );

  if (existing.length > 0) throw new ApiError(400, "Friend request already exists or user is already your friend");

  const [friendship] = await db.insert(friendships).values({
    requester_id: requesterId,
    receiver_id: receiver.id,
    status: "pending",
  }).returning();

  res.json(ApiResponse.success({ friendshipId: friendship.id }, "Friend request sent"));
};

// Accept friend request
export const acceptFriendRequest = async (req, res) => {
  const { friendshipId } = req.body;
  const userId = req.user.id;

  const result = await db.select().from(friendships).where(eq(friendships.id, friendshipId));
  const friendship = result[0];
  if (!friendship) throw new ApiError(404, "Friend request not found");

  if (friendship.receiver_id !== userId) throw new ApiError(403, "Not authorized to accept this request");

  await db.update(friendships)
    .set({ status: "accepted" })
    .where(eq(friendships.id, friendshipId));

  res.json(ApiResponse.success(null, "Friend request accepted"));
};

// Reject friend request
export const rejectFriendRequest = async (req, res) => {
  const { friendshipId } = req.body;
  const userId = req.user.id;

  const result = await db.select().from(friendships).where(eq(friendships.id, friendshipId));
  const friendship = result[0];
  if (!friendship) throw new ApiError(404, "Friend request not found");

  if (friendship.receiver_id !== userId) throw new ApiError(403, "Not authorized to reject this request");

  await db.update(friendships)
    .set({ status: "rejected" })
    .where(eq(friendships.id, friendshipId));

  res.json(ApiResponse.success(null, "Friend request rejected"));
};

// List friends
export const listFriends = async (req, res) => {
  const userId = req.user.id;

  const friends = await db.select()
    .from(friendships)
    .where(
      eq(friendships.status, "accepted"),
      or(eq(friendships.requester_id, userId), eq(friendships.receiver_id, userId))
    );

  // Map to friend user objects
  const friendIds = friends.map(f => (f.requester_id === userId ? f.receiver_id : f.requester_id));

  const friendUsers = await db.select().from(users).where(friendIds.length ? { id: friendIds } : null);

  res.json(ApiResponse.success(friendUsers, "Friends list fetched"));
};
