import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { UserController } from "./user.controller";

export const userRouter = Router();

// Public route - kullanıcı profil görüntüleme (authenticated users için)
userRouter.get("/:id/profile", authGuard(["CUSTOMER", "PROVIDER", "SUPER_ADMIN"]), UserController.getPublicProfile);
userRouter.get("/:id/services", authGuard(["CUSTOMER", "PROVIDER", "SUPER_ADMIN"]), UserController.getUserServices);

// Authenticated user routes - kendi profil resmini güncelleme
userRouter.post("/me/avatar", authGuard(["CUSTOMER", "PROVIDER", "SUPER_ADMIN"]), UserController.updateAvatar);
// Authenticated user routes - kendi profil bilgilerini güncelleme
userRouter.patch("/me/profile", authGuard(["CUSTOMER", "PROVIDER", "SUPER_ADMIN"]), UserController.updateProfile);

// Admin routes
userRouter.use(authGuard(["SUPER_ADMIN"]));

userRouter.get("/", UserController.list);
userRouter.patch("/:id", UserController.update);





