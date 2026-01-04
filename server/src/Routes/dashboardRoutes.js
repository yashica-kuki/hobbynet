import express from "express";
import { getDashboardData, createPost, toggleLike, joinCommunity } from "../Controllers/dashboardController.js";

const router = express.Router();

router.get("/dashboard/:userId", getDashboardData);

// New Actions
router.post("/post/create", createPost);
router.post("/post/like", toggleLike);
router.post("/community/join", joinCommunity);

export default router;