import * as auditModel from "../models/audit.model";

export function getAudits() {
    return auditModel.readAll();
}

export function getAudit(id: number | string) {
    return auditModel.readById(id);
}