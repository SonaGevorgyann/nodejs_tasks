import { Request, Response, RequestHandler } from "express";

type Handler<P> = (req: Request<P>, res: Response) => Promise<unknown>;

// forwards rejected promises to the error handler
export const wrap = <P = Record<string, never>>(handler: Handler<P>): RequestHandler<P> =>
    (req, res, next) => {
        handler(req, res).catch(next);
    };