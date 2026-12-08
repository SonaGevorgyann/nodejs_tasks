import { EventEmitter } from "events";
import readJson from "../utils/read-json";
import { validateRecord, UserRecord } from "../utils/validators/validation";
import * as userModel from "../models/user.model";

type ReadCallback = (error: Error | null, records?: unknown[]) => void;
type WriteCallback = (error: Error | null, userIds?: number[]) => void;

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

                this.#saveRecords(accepted, (saveError, userIds) => {
                    if (saveError) {
                        this.emit("error", saveError);
                    } else {
                        this.emit("completed", userIds);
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
        userModel.saveChanged(records, callback);
    }
}

export default ImportJob;