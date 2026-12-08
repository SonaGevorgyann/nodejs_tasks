import { Router } from "express";
import * as importController from "../controllers/import.controller";

const router = Router();

router.post("/import", (req, res, next) => {
    importController.startImport((error, auditId) => {
        if (error) {
            next(error);
        } else {
            res.status(201).json({ auditId: Number(auditId) });
        }
    });
});

export default router;