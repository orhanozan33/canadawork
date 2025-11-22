import { Router } from "express";
import { AuthController } from "./auth.controller";
import { authGuard } from "../../middleware/authGuard";

export const authRouter = Router();

authRouter.post("/register", AuthController.register);
authRouter.post("/login", AuthController.login);
authRouter.post("/refresh", AuthController.refresh);
authRouter.put("/service-expertise", authGuard(), AuthController.updateServiceExpertise);

