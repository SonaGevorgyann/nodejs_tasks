import * as auditModel from "../models/audit.model";

export function getAudits(
    callback: (error: Error | null, audits?: unknown[]) => void
): void {
    auditModel.readAll(callback);
}

export function getAudit(fileName: string, callback: (error: Error | null, audit?: unknown) => void
): void {
    auditModel.readById(fileName, callback);
}