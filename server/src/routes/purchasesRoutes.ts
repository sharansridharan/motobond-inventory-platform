import { Router } from "express";
import {
  listPurchases,
  createPurchase,
  getPurchaseById,
} from "../controllers/purchasesController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, requireRole("Admin"), listPurchases);
router.post("/", authenticate, requireRole("Admin"), createPurchase);
router.get("/:id", authenticate, requireRole("Admin"), getPurchaseById);

export default router;
