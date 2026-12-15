import { Router, Request, Response, RequestHandler } from "express";
import * as userController from "../controllers/user.controller";
import { saveImage, safeRemoveFile } from "../utils/file-helper";
import upload from "../middlewares/upload";

const router = Router();
type IdParams = { id: string };

type Handler<P> = (req: Request<P>, res: Response) => Promise<unknown>;

// forwards rejected promises to the error handler
const wrap = <P = Record<string, never>>(handler: Handler<P>): RequestHandler<P> =>
    (req, res, next) => {
        handler(req, res).catch(next);
    };



    
router.get("/users", wrap(async (req, res) => {
    const users = await userController.getUsers();
    res.json(users);
}));

router.get("/users/:id", wrap<IdParams>(async (req, res) => {
    const user = await userController.getUserById(req.params.id); // now string
    res.json(user);
}));

router.post("/users", wrap(async (req, res) => {
    const user = await userController.createUser(req.body.name);
    res.status(201).json(user);
}));

router.put("/users/:id", wrap<IdParams>(async (req, res) => {
    const user = await userController.replaceUser(req.params.id, req.body);
    res.json(user);
}));


router.delete("/users/:id", wrap<IdParams>(async (req, res) => {
    await userController.deleteUser(req.params.id);
    res.status(204).end();
}));


router.patch("/users/:id", wrap<IdParams>(async (req, res) => {
    const user = await userController.patchUser(req.params.id, req.body);
    res.json(user);
}));


router.post("/users/:id/picture", upload.single("picture"), wrap<IdParams>(async (req, res) => {
    const picture = await saveImage(req.file);

    try {
        const user = await userController.updateUserPicture(req.params.id, picture);
        res.json(user);
    } catch (error) {
        await safeRemoveFile(picture);
        throw error;
    }
}));

router.delete("/users/:id/picture", wrap<IdParams>(async (req, res) => {
    const user = await userController.deleteUserPicture(req.params.id);
    res.json(user);
}));

export default router;