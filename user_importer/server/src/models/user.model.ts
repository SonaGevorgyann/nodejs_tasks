import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { AppError } from "../middlewares/error-handler";
import { removeFile } from "../utils/file-helper";

type ReadAllCallback = (error: Error | null, users?: User[]) => void;
type UserCallback = (error: Error | null, user?: User) => void;
type DeleteCallback = (error: Error | null) => void;

const repo = () => AppDataSource.getRepository(User);

function run<T>(
    work: () => Promise<T>,
    callback: (error: Error | null, result?: T) => void
): void {
    work().then(
        (result) => callback(null, result),
        (error) => callback(error as Error)
    );
}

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

function deleteFile(filePath: string): Promise<void> {
    return new Promise((resolve) => removeFile(filePath, () => resolve()));
}

function readAll(callback: ReadAllCallback): void {
    run(() => repo().find({ order: { id: "ASC" } }), callback);
}

function readById(id: number | string, callback: UserCallback): void {
    run(() => findUser(id), callback);
}

function deleteById(id: number | string, callback: DeleteCallback): void {
    run(async () => {
        const user = await findUser(id);
        await repo().remove(user);
    }, callback);
}

function updateById(id: number | string, name: string, callback: UserCallback): void {
    run(async () => {
        if (typeof name !== "string" || !name.trim()) {
            throw new AppError(400, "Name is required");
        }

        const user = await findUser(id);
        user.name = name.trim();

        return repo().save(user);
    }, callback);
}

function updatePictureById(id: number | string, picture: string, callback: UserCallback): void {
    run(async () => {
        const user = await findUser(id);
        const oldPicture = user.picture;

        user.picture = picture;
        await repo().save(user);

        if (oldPicture) {
            await deleteFile(oldPicture);
        }

        return user;
    }, callback);
}

function deletePictureById(id: number | string, callback: UserCallback): void {
    run(async () => {
        const user = await findUser(id);

        if (!user.picture) {
            return user;
        }

        const oldPicture = user.picture;

        user.picture = null;
        await repo().save(user);
        await deleteFile(oldPicture);

        return user;
    }, callback);
}

function create(name: string, callback: UserCallback): void {
    run(async () => {
        if (typeof name !== "string" || !name.trim()) {
            throw new AppError(400, "Name is required");
        }

        const user = repo().create({
            name: name.trim(),
            timestamp: Date.now(),
        });

        return repo().save(user);
    }, callback);
}

export {
    readAll,
    readById,
    deleteById,
    updateById,
    updatePictureById,
    deletePictureById,
    create
};