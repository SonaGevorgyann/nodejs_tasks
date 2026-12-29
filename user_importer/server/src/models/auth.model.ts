import bcrypt from "bcryptjs";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { AppError } from "../middlewares/error-handler";
import { validateName } from "../utils/validators/validation";

const repo = () => AppDataSource.getRepository(User);

export async function register(data: { name?: string; email?: string; password?: string }) {
    const name = validateName(data?.name);
    const email = typeof data?.email === "string" ? data.email.trim().toLowerCase() : "";
    const password = data?.password;

    if (!/^\S+@\S+\.\S+$/.test(email)) {
        throw new AppError(400, "A valid email is required");
    }
    if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
        throw new AppError(400, "Password must be at least 8 characters and at most 72 bytes");
    }
    if (await repo().findOneBy({ email })) {
        throw new AppError(409, "Email is already registered");
    }

    const hash = await bcrypt.hash(password, 12);
    const user = await repo().save(repo().create({ name, email, password: hash }));

    return { id: user.id, name: user.name, email: user.email };
}


export async function login(data: { email?: string; password?: string }) {
    const email = typeof data?.email === "string" ? data.email.trim().toLowerCase() : "";
    const password = data?.password;

    if (!email || typeof password !== "string" || !password) {
        throw new AppError(400, "Email and password are required");
    }

    const user = await repo().findOne({
        where: { email },
        select: { id: true, name: true, email: true, password: true },
    });

    const isCorrect = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !isCorrect) {
        throw new AppError(401, "Invalid email or password");
    }

    return { id: user.id, name: user.name, email: user.email };
}
