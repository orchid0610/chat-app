import { db } from "../config/db.js";
import { messages, friendships, room_members } from "../db/schema.js";
import { eq, or, isNull } from "drizzle-orm";

export default function chatSocket(io, socket, usersMap) {
    const userId = socket.userId;

    (async () => {
        const offlineMessages = await db
            .select()
            .from(messages)
            .where(eq(messages.receiver_id, userId))
            .where(isNull(messages.read_at));

        offlineMessages.forEach((msg) => {
            socket.emit("private_message", {
                fromUserId: msg.sender_id,
                message: msg.content,
                created_at: msg.created_at,
                offline: true,
            });
        });
    })();

    socket.on("private_message", async ({ toUserId, message }) => {
        try {
            // Verify friendship
            const friendship = await db.select()
                .from(friendships)
                .where(
                    eq(friendships.status, "accepted"),
                    or(
                        eq(friendships.requester_id, userId) && eq(friendships.receiver_id, toUserId),
                        eq(friendships.requester_id, toUserId) && eq(friendships.receiver_id, userId)
                    )
                );
            if (!friendship.length) {
                return socket.emit("message_status", { success: false, message: "You are not friends with this user" });
            }

            // Save message
            const [msg] = await db.insert(messages).values({
                sender_id: userId,
                receiver_id: toUserId,
                content: message,
            }).returning();

            const toSocketId = usersMap.get(toUserId);
            if (toSocketId) {
                io.to(toSocketId).emit("private_message", {
                    fromUserId: userId,
                    message,
                    created_at: msg.created_at,
                });
            }

            // Confirm to sender
            socket.emit("message_status", { success: true, message_id: msg.id });

        } catch (err) {
            socket.emit("message_status", { success: false, message: err.message });
        }
    });

    socket.on("message_read", async ({ messageId }) => {
        try {
            const [msg] = await db.update(messages)
                .set({ read_at: new Date() })
                .where(eq(messages.id, messageId))
                .returning();

            if (!msg) return;

            const senderSocketId = usersMap.get(msg.sender_id);
            if (senderSocketId) {
                io.to(senderSocketId).emit("message_read", { messageId, readerId: userId });
            }
        } catch (err) {
            console.error(err);
        }
    });

    socket.on("typing", async ({ toUserId, typing }) => {
        const friendship = await db.select()
            .from(friendships)
            .where(
                eq(friendships.status, "accepted"),
                or(
                    eq(friendships.requester_id, userId) && eq(friendships.receiver_id, toUserId),
                    eq(friendships.requester_id, toUserId) && eq(friendships.receiver_id, userId)
                )
            );
        if (!friendship.length) return;

        const toSocketId = usersMap.get(toUserId);
        if (toSocketId) {
            io.to(toSocketId).emit("typing", { fromUserId: userId, typing });
        }
    });

    socket.on("room_message", async ({ roomId, message }) => {
        try {
            // Verify membership
            const membership = await db.select().from(room_members)
                .where(eq(room_members.room_id, roomId))
                .where(eq(room_members.user_id, userId));
            if (!membership.length) {
                return socket.emit("message_status", { success: false, message: "You are not a member of this room" });
            }

            // Save message
            const [msg] = await db.insert(messages).values({
                sender_id: userId,
                room_id: roomId,
                content: message,
            }).returning();

            // Emit to room
            io.to(`room_${roomId}`).emit("room_message", {
                fromUserId: userId,
                roomId,
                message,
                created_at: msg.created_at,
            });

            socket.emit("message_status", { success: true, message_id: msg.id });
        } catch (err) {
            socket.emit("message_status", { success: false, message: err.message });
        }
    });

    socket.on("room_joined", async ({ roomId }) => {
        socket.join(`room_${roomId}`);
        io.to(`room_${roomId}`).emit("room_member_joined", { userId });
    });

    socket.on("room_left", async ({ roomId }) => {
        socket.leave(`room_${roomId}`);
        io.to(`room_${roomId}`).emit("room_member_left", { userId });
    });

    (async () => {
        const memberships = await db.select().from(room_members).where(eq(room_members.user_id, userId));
        memberships.forEach((m) => {
            socket.join(`room_${m.room_id}`);
        });
    })();
}

