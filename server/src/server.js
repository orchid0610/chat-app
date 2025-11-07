import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import routes from "./routes/index.js";
import initSocket from "./socket/index.js";
import { ENV } from "./config/env.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

app.use("/api", routes);

app.use(errorHandler);

initSocket(io);

server.listen(ENV.PORT, () => {
  console.log(`🚀 Server running on http://localhost:${ENV.PORT}`);
});
