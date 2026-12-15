import { EventEmitter } from "events";
import readJson from "../utils/read-json";
import { validateRecord, UserRecord } from "../utils/validators/validation";
import {saveChanged}  from "../services/user-sync.service";

export interface AcceptedRecord extends UserRecord {
    timestamp: number;
}

class ImportJob extends EventEmitter {
    #seenIds = new Set<number>();

    constructor(private readonly inputPath: string) {
        super();
    }

    async start(): Promise<void> {
        this.emit("started");

        try {
            const records = await this.#readRecords();
            const accepted = this.#processRecords(records);
            const userIds = await saveChanged(
                accepted.map(({ externalId, ...rest }) => ({ externalId: externalId, ...rest }))
            );

            this.emit("completed", userIds);
        } catch (error) {
            this.emit("error", error);
        }
    }

    async #readRecords(): Promise<unknown[]> {
        const records = await readJson(this.inputPath);

        if (!Array.isArray(records)) {
            throw new Error("Input JSON must be an array");
        }

        return records;
    }

    #processRecords(records: unknown[]): AcceptedRecord[] {
        const accepted: AcceptedRecord[] = [];

        for (const raw of records) {
            const result = validateRecord(raw);

            if (!result.valid) {
                this.emit("skipped", raw, result.reason);
                continue;
            }

            if (this.#seenIds.has(result.record.externalId)) {
                this.emit("skipped", raw, "Duplicate ID");
                continue;
            }

            this.#seenIds.add(result.record.externalId);

            const acceptedRecord: AcceptedRecord = {
                ...result.record,
                timestamp: Date.now(),
            };

            accepted.push(acceptedRecord);
            this.emit("accepted", acceptedRecord);
        }

        return accepted;
    }
}

export default ImportJob;