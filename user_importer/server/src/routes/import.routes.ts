import { Router } from "express";
import * as importController from "../controllers/import.controller";

const router = Router();

router.post("/import", async (req, res, next) => {
    try {
        const result = await importController.startImport();
        res.json({ message: result });
    } catch (error) {
        next(error);
    }
});

export default router;