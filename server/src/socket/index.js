import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";
import chatSocket from "./chatSocket.js";

const usersMap = new Map();

export default function initSocket(io) {
  io.on("connection", (socket) => {
    console.log("⚡ Socket connected:", socket.id);

    const { token } = socket.handshake.auth;
    if (!token) {
      console.log("No token, disconnecting");
      return socket.disconnect();
    }

    try {
      const user = jwt.verify(token, ENV.JWT_SECRET);
      socket.userId = user.id;
      usersMap.set(user.id, socket.id);

      console.log(`🟢 User connected: ${user.id}`);

      chatSocket(io, socket, usersMap);

      socket.on("disconnect", () => {
        usersMap.delete(user.id);
        console.log(`🔴 User disconnected: ${user.id}`);
      });

    } catch (err) {
      console.log("Invalid token, disconnecting socket");
      socket.disconnect();
    }
  });
}
