import { userLogin, userRegister, updateProfile } from "../controller/auth.controller.js";

import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";

const authRouter = Router();

authRouter.post("/register", userRegister);
authRouter.post("/login", userLogin);

// Protected profile update route
authRouter.patch("/profile", authMiddleware, updateProfile);

export default authRouter;
