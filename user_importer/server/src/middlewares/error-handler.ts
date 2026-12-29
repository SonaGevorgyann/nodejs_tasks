import { Request, Response, NextFunction } from "express";
import { MulterError } from "multer";

export class AppError extends Error {
    public readonly status: number;

    constructor(status: number, message: string) {
        super(message);
        this.name = "AppError";
        this.status = status;
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

export function errorHandler(
    error: any,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (error instanceof MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    res.status(status).json({ error: error.message });
    return;
}
    console.error(error);

    if (error.status) {
        res.status(error.status).json({ error: error.message });
    } else {
        res.status(500).json({ error: "Server error" });
    }
}