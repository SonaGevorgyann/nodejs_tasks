import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { AppError } from "../middlewares/error-handler";
import { safeRemoveFile } from "../utils/file-helper";
import {validateName, validatePicture} from "../utils/validators/validation"

const repo = () => AppDataSource.getRepository(User);

type PatchData = {
    name?: string;
    picture?: string | null;
};

type ReplaceData = {
    name: string;
    picture?: string | null;
};


async function findUser(id: number | string): Promise<User> {
    const numericId = Number(id);

    if (!Number.isInteger(numericId)) {
        throw new AppError(404, "User not found");
    }

    const user = await repo().findOneBy({ id: numericId });

    if (!user) {
        throw new AppError(404, "User not found");
    }

    return user;
}

function readAll(): Promise<User[]> {
    return repo().find({ order: { id: "ASC" } });
}

async function readById(id: number | string): Promise<User> {
    const user = await findUser(id);
    return repo().findOneOrFail({ where: { id: user.id }, relations: { audits: true } });
}

async function remove(id: number | string): Promise<void> {
    const user = await findUser(id);
    const picture = user.picture;

    await repo().remove(user);

    if (picture) {
        await safeRemoveFile(picture);
    }
}


async function create(name: string): Promise<User> {
    if (typeof name !== "string" || !name.trim()) {
        throw new AppError(400, "Name is required");
    }

    const user = repo().create({
        name: name.trim(),
        timestamp: Date.now(),
    });

    return repo().save(user);
}

async function saveUser(user: User, oldPicture: string | null): Promise<User> {
    const saved = await repo().save(user);

    if (oldPicture && oldPicture !== saved.picture) {
        await safeRemoveFile(oldPicture);
    }

    return saved;
}

async function replace(id: number | string, data: ReplaceData): Promise<User> {
    const name = validateName(data?.name);
    const picture = data.picture ?? null;

    validatePicture(picture);

    const user = await findUser(id);
    const oldPicture = user.picture;

    user.name = name;
    user.picture = picture;

    return saveUser(user, oldPicture);
}


async function patch(id: number | string, data: PatchData): Promise<User> {
    const hasName = data?.name !== undefined;
    const hasPicture = data?.picture !== undefined;

    if (!hasName && !hasPicture) {
        throw new AppError(400, "Nothing to update");
    }

    const name = hasName ? validateName(data.name) : undefined;

    if (hasPicture) validatePicture(data.picture);

    const user = await findUser(id);
    const oldPicture = user.picture;

    if (name !== undefined) user.name = name;
    if (hasPicture) user.picture = data.picture as string | null;

    return saveUser(user, oldPicture);
}


export {
    create,
    readAll,
    readById,
    replace,
    patch,
    remove,
};