import { db } from "../config/db.js";
import { messages, friendships, room_members } from "../db/schema.js";
import { eq, or, and, isNull } from "drizzle-orm";

export default function chatSocket(io, socket, usersMap) {
  const userId = socket.userId;

  // Deliver offline messages on connect
  (async () => {
    const offlineMessages = await db
      .select()
      .from(messages)
      .where(and(eq(messages.receiver_id, userId), isNull(messages.read_at)));

    offlineMessages.forEach((msg) => {
      socket.emit("private_message", {
        fromUserId: msg.sender_id,
        message: msg.content,
        created_at: msg.created_at,
        offline: true,
      });
    });
  })();

  // Auto-join all rooms user belongs to
  (async () => {
    const memberships = await db.select().from(room_members).where(eq(room_members.user_id, userId));
    memberships.forEach((m) => socket.join(`room_${m.room_id}`));
  })();

  socket.on("private_message", async ({ toUserId, message }) => {
    try {
      const friendship = await db.select().from(friendships).where(
        and(
          eq(friendships.status, "accepted"),
          or(
            and(eq(friendships.requester_id, userId), eq(friendships.receiver_id, toUserId)),
            and(eq(friendships.requester_id, toUserId), eq(friendships.receiver_id, userId))
          )
        )
      );
      if (!friendship.length) {
        return socket.emit("message_status", { success: false, message: "You are not friends with this user" });
      }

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

      socket.emit("message_status", { success: true, message_id: msg.id });
    } catch (err) {
      socket.emit("message_status", { success: false, message: err.message });
    }
  });

  socket.on("message_read", async ({ messageId }) => {
    try {
      const [msg] = await db
        .update(messages)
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
    try {
      const friendship = await db.select().from(friendships).where(
        and(
          eq(friendships.status, "accepted"),
          or(
            and(eq(friendships.requester_id, userId), eq(friendships.receiver_id, toUserId)),
            and(eq(friendships.requester_id, toUserId), eq(friendships.receiver_id, userId))
          )
        )
      );
      if (!friendship.length) return;

      const toSocketId = usersMap.get(toUserId);
      if (toSocketId) {
        io.to(toSocketId).emit("typing", { fromUserId: userId, typing });
      }
    } catch (err) {
      console.error(err);
    }
  });

  socket.on("room_message", async ({ roomId, message }) => {
    try {
      const membership = await db.select().from(room_members).where(
        and(eq(room_members.room_id, roomId), eq(room_members.user_id, userId))
      );
      if (!membership.length) {
        return socket.emit("message_status", { success: false, message: "You are not a member of this room" });
      }

      const [msg] = await db.insert(messages).values({
        sender_id: userId,
        room_id: roomId,
        content: message,
      }).returning();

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

  socket.on("room_joined", ({ roomId }) => {
    socket.join(`room_${roomId}`);
    io.to(`room_${roomId}`).emit("room_member_joined", { userId });
  });

  socket.on("room_left", ({ roomId }) => {
    socket.leave(`room_${roomId}`);
    io.to(`room_${roomId}`).emit("room_member_left", { userId });
  });
}
