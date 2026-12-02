import { Router } from "express";
import authRoutes from "./authRoutes.js";
import productsRoutes from "./productsRoutes.js";
import vendorsRoutes from "./vendorsRoutes.js";
import { alertsRouter, inventoryRouter, stockRouter } from "./inventoryRoutes.js";
import cutsRoutes from "./cutsRoutes.js";
import movementsRoutes from "./movementsRoutes.js";
import purchasesRoutes from "./purchasesRoutes.js";
import enquiriesRoutes from "./enquiriesRoutes.js";
import healthRoutes from "./healthRoutes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/products", productsRoutes);
router.use("/vendors", vendorsRoutes);
router.use("/inventory", inventoryRouter);
router.use("/stock", stockRouter);
router.use("/cuts", cutsRoutes);
router.use("/movements", movementsRoutes);
router.use("/purchases", purchasesRoutes);
router.use("/alerts", alertsRouter);
router.use("/enquiries", enquiriesRoutes);

export default router;
