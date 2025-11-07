import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  createGroup,
  addMember,
  removeMember,
  listMembers
} from "../controllers/groupController.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", createGroup);          
router.post("/add", addMember);         
router.post("/remove", removeMember);    
router.get("/:roomId/members", listMembers); 

export default router;
