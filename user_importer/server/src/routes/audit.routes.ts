import { Router } from "express";
import * as auditController from "../controllers/audit.controller";

const router = Router();

router.get("/audits", async (req, res, next) => {
    try {
        const audits = await auditController.getAudits();
        res.json(audits);
    } catch (error) {
        next(error);
    }
});

router.get("/audits/:id", async (req, res, next) => {
    try {
        const audit = await auditController.getAudit(req.params.id);
        res.json(audit);
    } catch (error) {
        next(error);
    }
});

export default router;