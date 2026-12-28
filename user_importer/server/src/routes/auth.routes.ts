import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { wrap } from "../utils/wrap";
import { authenticate } from "../middlewares/authenticate";
import * as userController from "../controllers/user.controller";
import upload from "../middlewares/upload";
import { saveImage, safeRemoveFile } from "../utils/file-helper";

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

router.get("/me", authenticate, wrap(async (req, res) => {
    const user = await userController.getUserById(res.locals.userId);
    res.json(user);
}));

router.patch("/me", authenticate, wrap(async (req, res) => {
    const user = await userController.patchUser(res.locals.userId, { name: req.body?.name });
    res.json(user);
}));

router.post("/me/picture", authenticate, upload.single("picture"), wrap(async (req, res) => {
    const picture = await saveImage(req.file);

    try {
        res.json(await userController.updateUserPicture(res.locals.userId, picture));
    } catch (error) {
        await safeRemoveFile(picture);
        throw error;
    }
}));

router.delete("/me/picture", authenticate, wrap(async (req, res) => {
    res.json(await userController.deleteUserPicture(res.locals.userId));
}));

export default router;