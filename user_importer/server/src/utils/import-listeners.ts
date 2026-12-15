import { EventEmitter } from "events";
import audit from "../models/audit-state";
import * as auditModel from "../models/audit.model";

function logStarted(): void {
    console.log("Import started");
}

function logAccepted(record: unknown): void {
    console.log("EVENT: Accepted:", record);
}

function logSkipped(record: unknown, reason: string): void {
    console.log("EVENT: Skipped:", record, "-", reason);
}

function logSummary(): void {
    console.log(`Imported ${audit.imported}, skipped ${audit.skipped}`);
}

function logAuditSaved(auditId: number): void {
    console.log("Audit saved, id:", auditId);
}

async function saveAudit(userIds: number[]): Promise<number> {
    const auditData = audit.toData(Date.now());

    const saved = await auditModel.save({
        ...auditData,
        userIds,
    });

    return saved.id;
}

async function handleCompleted(userIds: number[]): Promise<string> {
    logSummary();

    const auditId = await saveAudit(userIds);

    logAuditSaved(auditId);

    return String(auditId);
}

function registerListeners(job: EventEmitter): Promise<string> {
    return new Promise((resolve, reject) => {
        let finished = false;

        function finish(error: Error | null, result?: string): void {
            if (finished) return;

            finished = true;

            if (error) {
                reject(error);
            } else {
                resolve(result!);
            }
        }

        job.on("started", logStarted);
        job.on("accepted", logAccepted);
        job.on("skipped", logSkipped);

        job.on("accepted", () => audit.incrementImported());
        job.on("skipped", () => audit.incrementSkipped());

        job.on("completed", async (userIds: number[] = []) => {
            try {
                const result = await handleCompleted(userIds);
                finish(null, result);
            } catch (error) {
                const err = error instanceof Error
                    ? error
                    : new Error(String(error));

                console.error("Import failed:", err.message);
                finish(err);
            }
        });

        job.on("error", (error: Error) => {
            console.error("Import failed:", error.message);
            finish(error);
        });
    });
}

export { registerListeners };
