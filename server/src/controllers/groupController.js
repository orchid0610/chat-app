import { db } from "../config/db.js";
import { rooms, room_members, users } from "../db/schema.js";
import { eq, inArray } from "drizzle-orm";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

// Create group
export const createGroup = async (req, res) => {
    const { name, memberUserIds } = req.body;
    const ownerId = req.user.id;

    if (!name) throw new ApiError(400, "Group name is required");

    // Insert group
    const [room] = await db.insert(rooms).values({
        name,
        owner_id: ownerId,
    }).returning();

    // Add owner + members
    const members = [...new Set([ownerId, ...(memberUserIds || [])])]; // include owner
    const roomMembers = members.map((id) => ({ room_id: room.id, user_id: id }));
    await db.insert(room_members).values(roomMembers);

    res.status(201).json(ApiResponse.success({ room, members }, "Group created"));
};

// Add member to group
export const addMember = async (req, res) => {
    const { roomId, userId } = req.body;
    const user = req.user;

    // Check if requester is owner or member
    const room = await db.select().from(rooms).where(eq(rooms.id, roomId));
    if (!room[0]) throw new ApiError(404, "Group not found");
    if (room[0].owner_id !== user.id) throw new ApiError(403, "Only owner can add members");

    // Check if user already member
    const existing = await db.select().from(room_members)
        .where(eq(room_members.room_id, roomId))
        .where(eq(room_members.user_id, userId));
    if (existing.length) throw new ApiError(400, "User already in group");

    await db.insert(room_members).values({ room_id: roomId, user_id: userId });
    res.json(ApiResponse.success(null, "Member added"));
};

// Remove member from group
export const removeMember = async (req, res) => {
    const { roomId, userId } = req.body;
    const user = req.user;

    const room = await db.select().from(rooms).where(eq(rooms.id, roomId));
    if (!room[0]) throw new ApiError(404, "Group not found");
    if (room[0].owner_id !== user.id) throw new ApiError(403, "Only owner can remove members");

    await db.delete(room_members)
        .where(eq(room_members.room_id, roomId))
        .where(eq(room_members.user_id, userId));

    res.json(ApiResponse.success(null, "Member removed"));
};

// List members
export const listMembers = async (req, res) => {
    const { roomId } = req.params;

    const members = await db.select()
        .from(room_members)
        .where(eq(room_members.room_id, roomId));

    const userIds = members.map(m => m.user_id);
    const usersList = await db.select().from(users).where(userIds.length ? { id: userIds } : null);

    res.json(ApiResponse.success(usersList, "Group members fetched"));
};
