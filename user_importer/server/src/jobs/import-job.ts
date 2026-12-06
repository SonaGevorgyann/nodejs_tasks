import { EventEmitter } from "events";
import readJson from "../utils/read-json";
import { validateRecord, UserRecord } from "../utils/validators/validation";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { toCallback } from "../utils/to-callback";

type ReadCallback = (error: Error | null, records?: unknown[]) => void;
type WriteCallback = (error: Error | null) => void;

export interface AcceptedRecord extends UserRecord {
    picture?: string | null;
    timestamp: number;
}

class ImportJob extends EventEmitter {
    #seenIds = new Set<number>();

    constructor(private readonly inputPath: string) {
        super();
    }

    start(): void {
        this.emit("started");

        this.#readRecords((error, records) => {
            if (error) {
                this.emit("error", error);
            } else {
                const accepted = this.#processRecords(records!);

                this.#saveRecords(accepted, (saveError) => {
                    if (saveError) {
                        this.emit("error", saveError);
                    } else {
                        this.emit("completed");
                    }
                });
            }
        });
    }

    #readRecords(callback: ReadCallback): void {
        readJson(this.inputPath, (error, records) => {
            if (error) {
                callback(error);
            } else if (!Array.isArray(records)) {
                callback(new Error("Input JSON must be an array"));
            } else {
                callback(null, records);
            }
        });
    }

    #processRecords(records: unknown[]): AcceptedRecord[] {
        const accepted: AcceptedRecord[] = [];

        for (const record of records) {
            const rejectionReason = this.#findRejectionReason(record);

            if (rejectionReason) {
                this.emit("skipped", record, rejectionReason);
            } else {
                const acceptedRecord = this.#accept(record as UserRecord);

                accepted.push(acceptedRecord);
                this.emit("accepted", acceptedRecord);
            }
        }

        return accepted;
    }

    #findRejectionReason(record: unknown): string | null {
        const result = validateRecord(record);

        if (!result.valid) return result.reason;
        if (this.#seenIds.has((record as UserRecord).id)) return "Duplicate ID";

        return null;
    }

    #accept(record: UserRecord): AcceptedRecord {
        this.#seenIds.add(record.id);

        return this.#addTimestamp(record);
    }

    #addTimestamp(record: UserRecord): AcceptedRecord {
        return { ...record, timestamp: Date.now() };
    }

    #saveRecords(records: AcceptedRecord[], callback: WriteCallback): void {
        const repo = AppDataSource.getRepository(User);

        const users = records.map((record) =>
            repo.create({
                id: record.id,
                name: record.name.trim(),
                timestamp: record.timestamp,
                // only set picture when the incoming record has one,
                // so existing pictures are not wiped
                ...(typeof record.picture === "string"
                    ? { picture: record.picture }
                    : {}),
            })
        );

        toCallback(repo.save(users), (error) => callback(error));
    }
}

export default ImportJob;