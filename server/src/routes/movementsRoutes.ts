import { Router } from "express";
import { listMovements, getMovementById } from "../controllers/movementsController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, requireRole("Admin", "Employee"), listMovements);
router.get("/:id", authenticate, requireRole("Admin", "Employee"), getMovementById);

export default router;
