import { Router } from "express";
import {
  getInventory,
  receiveStock,
  getStockSummary,
  getLowStockAlerts,
} from "../controllers/inventoryController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

export const inventoryRouter = Router();
inventoryRouter.get("/", authenticate, requireRole("Admin", "Employee"), getInventory);

export const stockRouter = Router();
stockRouter.post("/receive", authenticate, requireRole("Admin", "Employee"), receiveStock);
stockRouter.get("/summary", authenticate, requireRole("Admin", "Employee"), getStockSummary);

export const alertsRouter = Router();
alertsRouter.get("/low-stock", authenticate, requireRole("Admin", "Employee"), getLowStockAlerts);
