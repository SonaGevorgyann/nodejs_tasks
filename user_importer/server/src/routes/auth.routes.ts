import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { wrap } from "../utils/wrap";
import { authenticate } from "../middlewares/authenticate";

const router = Router();

router.post("/register", wrap(async (req, res) => {
    const result = await authController.register(req.body);
    res.status(201).json(result);
}));

router.post("/login", wrap (async (req, res) => {
    const result = await authController.login(req.body);
    res.status(200).json(result);
}));

router.post("/logout", authenticate, wrap(async (req, res) => {
    const token = req.headers.authorization!.split(" ")[1];
    await authController.logout(token);
    res.status(204).end();
}));

export default router;