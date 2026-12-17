import { In } from "typeorm";
import { AppDataSource } from "../data-source";
import { Audit } from "../entities/Audit";
import { User } from "../entities/User";
import { AppError } from "../middlewares/error-handler";

const repo = () => AppDataSource.getRepository(Audit);

function readAll(): Promise<Audit[]> {
    return repo().find({ order: { id: "DESC" } });
}

async function readById(id: number | string): Promise<Audit> {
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
}


async function save(data: {
    timestamp: number;
    imported: number;
    skipped: number;
    userIds?: number[];
}): Promise<Audit> {
    return AppDataSource.transaction(async (manager) => {
        const { userIds, ...auditData } = data;

        const audit = await manager.save(
            manager.create(Audit, auditData)
        );

        if (userIds?.length) {
            await manager
                .createQueryBuilder()
                .relation(Audit, "users")
                .of(audit.id)
                .add([...new Set(userIds)]);
        }

        return audit;
    });
}

export { readAll, readById, save };