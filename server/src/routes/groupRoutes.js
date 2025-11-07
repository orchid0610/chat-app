import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import {
  createGroup,
  addMember,
  removeMember,
  listMembers
} from "../controllers/groupController.js";

const router = express.Router();

router.use(verifyToken);

router.post("/", createGroup);          
router.post("/add", addMember);         
router.post("/remove", removeMember);    
router.get("/:roomId/members", listMembers); 

export default router;
