import { Router } from "express";
import { loginUserController, registerUserController, verifyTokenController, logoutController } from "../controller/user.controller";

const authRouter = Router();

authRouter.post("/register", registerUserController);
authRouter.post("/login", loginUserController);
authRouter.get("/verify", verifyTokenController);
authRouter.post("/logout", logoutController);

export default authRouter;