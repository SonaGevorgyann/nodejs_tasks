import { Request, Response, NextFunction } from "express";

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
    console.error(error);

    if (error.code === "ENOENT") {
        res.status(404).json({ error: "Not found" });
    } else if (error.status) {
        res.status(error.status).json({ error: error.message });
    } else {
        res.status(500).json({ error: "Server error" });
    }
}