import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { Token } from "../entities/Token";
import { AppError } from "./error-handler";
import { hashToken } from "../models/token.model";

export const authenticate: RequestHandler = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError(401, "Unauthorized");
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            throw new AppError(401, "Unauthorized");
        }

        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET is not set");
        }

        jwt.verify(token, secret);

        const tokenHash = hashToken(token);

        const tokenRecord = await AppDataSource
            .getRepository(Token)
            .findOne({
                where: { tokenHash },
            });

        if (!tokenRecord) {
            throw new AppError(401, "Unauthorized");
        }

        if (tokenRecord.expiresAt <= new Date()) {
            throw new AppError(401, "Unauthorized");
        }

        res.locals.userId = tokenRecord.userId;

        next();

    } catch (error) {
        next(error instanceof jwt.JsonWebTokenError
            ? new AppError(401, "Unauthorized")
            : error);
    }
};