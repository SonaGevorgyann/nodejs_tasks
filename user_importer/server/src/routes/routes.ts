import { Router } from "express";
import userRoutes from "./user.routes";
import auditRoutes from "./audit.routes";
import importRoutes from "./import.routes";

const router = Router();

router.use(userRoutes);
router.use(auditRoutes);
router.use(importRoutes);

export default router;