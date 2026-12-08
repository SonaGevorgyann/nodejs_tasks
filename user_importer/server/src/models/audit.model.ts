import { In } from "typeorm";
import { AppDataSource } from "../data-source";
import { Audit } from "../entities/Audit";
import { User } from "../entities/User";
import { AppError } from "../middlewares/error-handler";

type Callback<T> = (error: Error | null, result?: T) => void;

const repo = () => AppDataSource.getRepository(Audit);

function run<T>(work: () => Promise<T>, callback: Callback<T>): void {
    work().then(
        (result) => callback(null, result),
        (error) => callback(error as Error)
    );
}

function readAll(callback: Callback<Audit[]>): void {
    run(() => repo().find({ order: { id: "DESC" } }), callback);
}

function readById(id: number | string, callback: Callback<Audit>): void {
    run(async () => {
        const numericId = Number(id);

        if (!Number.isInteger(numericId)) {
            throw new AppError(404, "Audit not found");
        }

        const audit = await repo().findOne({
            where: { id: numericId },
            relations: { users: true },
        });

        if (!audit) {
            throw new AppError(404, "Audit not found");
        }

        return audit;
    }, callback);
}

function save(
    data: { timestamp: number; imported: number; skipped: number; userIds?: number[] },
    callback: Callback<Audit>
): void {
    run(() =>
        AppDataSource.transaction(async (manager) => {
            const { userIds, ...auditData } = data;
            const audit = await manager.save(manager.create(Audit, auditData));

            if (userIds?.length) {
                await manager.update(User, { id: In(userIds) }, { auditId: audit.id });
            }

            return audit;
        }),
        callback
    );
}

export { readAll, readById, save };