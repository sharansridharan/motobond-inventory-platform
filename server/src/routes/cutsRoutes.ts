import { Router } from "express";
import { createCut, listCuts } from "../controllers/cutsController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/", authenticate, requireRole("Admin", "Employee"), createCut);
router.get("/", authenticate, requireRole("Admin", "Employee"), listCuts);

export default router;
