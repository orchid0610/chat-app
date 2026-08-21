import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { sendFriendRequest, acceptFriendRequest, rejectFriendRequest, listFriends } from "../controllers/friendController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();

router.use(verifyToken);

router.post("/request", asyncHandler(sendFriendRequest));
router.post("/accept", asyncHandler(acceptFriendRequest));
router.post("/reject", asyncHandler(rejectFriendRequest));
router.get("/", asyncHandler(listFriends));

export default router;
