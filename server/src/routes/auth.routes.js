import { userLogin, userRegister, updateProfile, changePassword } from "../controller/auth.controller.js";

import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";

const authRouter = Router();

authRouter.post("/register", userRegister);
authRouter.post("/login", userLogin);

authRouter.patch("/profile", authMiddleware, updateProfile);
authRouter.patch("/change-password", authMiddleware, changePassword);

export default authRouter;
