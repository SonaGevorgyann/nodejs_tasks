import { Router, Request, Response, RequestHandler } from "express";
import * as userController from "../controllers/user.controller";
import { wrap } from "../utils/wrap";

const router = Router();
type IdParams = { id: string };
    
router.get("/users", wrap(async (req, res) => {
    const users = await userController.getUsers();
    res.json(users);
}));

router.get("/users/:id", wrap<IdParams>(async (req, res) => {
    const user = await userController.getUserById(req.params.id); // now string
    res.json(user);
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

export default router;