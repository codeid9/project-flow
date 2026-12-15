import dotenv from "dotenv";
dotenv.config();
import express from "express";
import userRouter from "./routes/user.routes.js";
import cors from "cors";

import authRouter from "./routes/auth.routes.js";
import projectRouter from "./routes/project.routes.js";
import taskRouter from "./routes/task.routes.js";
import activityRouter from "./routes/activity.routes.js";
import commentRouter from "./routes/comment.routes.js";

const app = express();
app.use(express.json());
app.use(cors());

app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/project", projectRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/activities", activityRouter);
app.use("/api/comments", commentRouter);

export default app;
