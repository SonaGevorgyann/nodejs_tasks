import { createHash, randomUUID } from "crypto";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { Token } from "../entities/Token";

const repo = () => AppDataSource.getRepository(Token);
const LIFETIME_SECONDS = 7 * 24 * 60 * 60;

export const hashToken = (token: string) =>
    createHash("sha256").update(token).digest("hex");

export async function createToken(userId: number): Promise<string> {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not set");

    const token = jwt.sign({ msg: "Hello world" }, secret, {
        jwtid: randomUUID(),
        expiresIn: LIFETIME_SECONDS,
    });

    await repo().save({
        tokenHash: hashToken(token),
        userId,
        expiresAt: new Date(Date.now() + LIFETIME_SECONDS * 1000),
    });

    return token;
}

export async function deleteToken(token: string): Promise<void> {
    await repo().delete({ tokenHash: hashToken(token) });
}