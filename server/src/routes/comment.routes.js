import express from "express";

import { addComment, getTaskComments } from "../controller/comment.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/task/:taskId", authMiddleware, addComment);

router.get("/task/:taskId", authMiddleware, getTaskComments);

export default router;
