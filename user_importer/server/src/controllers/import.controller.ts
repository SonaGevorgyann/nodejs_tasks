import { runImport } from "../services/import-service";

export function startImport(
    callback: (error: Error | null, auditId?: string) => void
): void {
    runImport(callback);
}
