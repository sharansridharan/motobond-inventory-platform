import { Router } from "express";
import {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productsController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", listProducts);
router.get("/:id", getProductById);
router.post("/", authenticate, requireRole("Admin"), createProduct);
router.put("/:id", authenticate, requireRole("Admin"), updateProduct);
router.delete("/:id", authenticate, requireRole("Admin"), deleteProduct);

export default router;
