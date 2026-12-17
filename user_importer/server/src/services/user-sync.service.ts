import { In } from "typeorm";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";

const repo = () => AppDataSource.getRepository(User);

type UserRecord = {
    externalId: number;
    name: string;
    picture?: string | null;
    timestamp: number;
};

export async function saveChanged(records: UserRecord[]): Promise<number[]> {
    if (records.length === 0) return [];

    const externalIds = records.map((rec) => rec.externalId);
    const existing = await repo().findBy({ externalId: In(records.map((rec) => rec.externalId)) });
    const byExternalId = new Map(existing.map((user) => [user.externalId, user]));

    const toSave: User[] = [];

    for (const record of records) {
        const current = byExternalId.get(record.externalId);

        if (!current) {
            toSave.push(
                repo().create({
                    externalId: record.externalId,
                    name: record.name,
                    timestamp: record.timestamp,
                    ...(typeof record.picture === "string" ? { picture: record.picture } : {}),
                })
            );
            continue;
        }

        const nameChanged = current.name !== record.name;
        const pictureChanged =
            typeof record.picture === "string" && record.picture !== current.picture;

        if (!nameChanged && !pictureChanged) continue;

        current.name = record.name;
        if (typeof record.picture === "string") current.picture = record.picture;
        current.timestamp = record.timestamp;

        toSave.push(current);
    }

    if (toSave.length > 0) await repo().save(toSave);

    const users = await repo().findBy({ externalId: In(externalIds) });

    return users.map((user) => user.id);
}