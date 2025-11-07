import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import {
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  listFriends
} from "../controllers/friendController.js";

const router = express.Router();

router.use(verifyToken);

router.post("/request", sendFriendRequest);
router.post("/accept", acceptFriendRequest);
router.post("/reject", rejectFriendRequest);
router.get("/", listFriends);

export default router;
