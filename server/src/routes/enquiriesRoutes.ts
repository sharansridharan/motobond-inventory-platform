import { Router } from "express";
import { createEnquiry, listEnquiries } from "../controllers/enquiriesController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/", createEnquiry);
router.get("/", authenticate, requireRole("Admin"), listEnquiries);

export default router;
