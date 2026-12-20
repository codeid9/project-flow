import express from "express";
import protect from "../middleware/auth.middleware.js";

import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../controller/notification.controller.js";

const notificationRouter = express.Router();

notificationRouter.get("/", protect, getNotifications);
notificationRouter.patch("/read-all", protect, markAllAsRead);
notificationRouter.patch("/:id/read", protect, markAsRead);
notificationRouter.delete("/:id", protect, deleteNotification);

export default notificationRouter;
