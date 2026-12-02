import { Router } from "express";
import { login, logout, getMe, portalSession } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/login", login);
router.post("/portal-session", portalSession);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);

export default router;
