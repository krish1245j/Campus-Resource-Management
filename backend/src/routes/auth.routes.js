import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
const authrouter = Router();

authrouter.post("/user/register", authController.RegisterUser);
authrouter.post("/user/login", authController.LoginUser);

authrouter.post("/admin/login", authController.LoginAdmin);

export default authrouter;
