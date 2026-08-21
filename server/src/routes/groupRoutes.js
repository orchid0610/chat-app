import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { createGroup, addMember, removeMember, listMembers } from "../controllers/groupController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = express.Router();

router.use(verifyToken);

router.post("/", asyncHandler(createGroup));
router.post("/add", asyncHandler(addMember));
router.post("/remove", asyncHandler(removeMember));
router.get("/:roomId/members", asyncHandler(listMembers));

export default router;
