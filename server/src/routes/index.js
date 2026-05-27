import express from "express";
import authRoutes from "./authRoutes.js";
import friendRoutes from "./friendRoutes.js";
import groupRoutes from "./groupRoutes.js";


const router = express.Router();

router.use("/auth", authRoutes);
router.use("/friend" , friendRoutes);
router.use("/group" , groupRoutes);


export default router;
