import { Router } from "express";
import {
  listVendors,
  getVendorById,
  createVendor,
  updateVendor,
  deleteVendor,
} from "../controllers/vendorsController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, requireRole("Admin", "Employee"), listVendors);
router.get("/:id", authenticate, requireRole("Admin"), getVendorById);
router.post("/", authenticate, requireRole("Admin"), createVendor);
router.put("/:id", authenticate, requireRole("Admin"), updateVendor);
router.delete("/:id", authenticate, requireRole("Admin"), deleteVendor);

export default router;
