import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { UserController } from "./user.controller";

export const userRouter = Router();

userRouter.use(authGuard(["SUPER_ADMIN"]));

userRouter.get("/", UserController.list);
userRouter.patch("/:id", UserController.update);





