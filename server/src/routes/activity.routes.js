import express from "express";
import { getProjectActivities } from "../controller/activity.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/project/:projectId", authMiddleware, getProjectActivities);

export default router;
