import express from "express";
import protect from "../middleware/auth.middleware.js";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  getWeeklyAnalytics,
  getMonthlyProductivity,
} from "../controller/task.controller.js";
import { getCalendarTasks } from "../controller/calendar.controller.js";

const taskRouter = express.Router();

taskRouter.post("/", protect, createTask);

taskRouter.get("/calendar", protect, getCalendarTasks);
taskRouter.get("/weekly-analytics", protect, getWeeklyAnalytics);
taskRouter.get("/monthly-productivity", protect, getMonthlyProductivity);

taskRouter.get("/project/:projectId", protect, getTasks);

taskRouter.put("/:id", protect, updateTask);
taskRouter.delete("/:id", protect, deleteTask);

export default taskRouter;
