import { Router } from "express";
import * as auditController from "../controllers/audit.controller";

const router = Router();

router.get("/audits", (req, res, next) => {
    auditController.getAudits((error, audits) => {
        if (error) {
            next(error);
        } else {
            res.json(audits);
        }
    });
});

router.get("/audits/:id", (req, res, next) => {
    auditController.getAudit(req.params.id, (error, audit) => {
        if (error) {
            next(error);
        } else {
            res.json(audit);
        }
    });
});

export default router;