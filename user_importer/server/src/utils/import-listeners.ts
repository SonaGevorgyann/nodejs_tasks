import { EventEmitter } from "events";
import audit from "../models/audit-state";
import * as auditModel from "../models/audit.model";

type Callback = (error: Error | null, result?: string) => void;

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

function saveAudit(userIds: number[], callback: (error: Error | null, auditId?: number) => void): void {
    const auditData = audit.toData(Date.now());

    auditModel.save({ ... auditData, userIds}, (error, saved) => {
        if (error) {
            callback(error);
        } else {
            callback(null, saved!.id);
        }
    });
}

function handleCompleted(userIds: number[], finish: Callback): void {
    logSummary();

    saveAudit(userIds, (error, auditId) => {
        if (error) {
            console.error("Import failed:", error.message);
            finish(error);
        } else {
            logAuditSaved(auditId!);
            finish(null, String(auditId));
        }
    });
}

function registerListeners(job: EventEmitter, done: Callback): void {
    let finished = false;

    function finish(error: Error | null, result?: string): void {
        if (!finished) {
            finished = true;
            done(error, result);
        }
    }

    job.on("started", logStarted);
    job.on("accepted", logAccepted);
    job.on("skipped", logSkipped);
    job.on("accepted", () => audit.incrementImported());
    job.on("skipped", () => audit.incrementSkipped());
    job.on("completed", (userIds: number[] = []) => handleCompleted(userIds, finish));

    job.on("error", (error: Error) => {
        console.error("Import failed:", error.message);
        finish(error);
    });
}

export { registerListeners };