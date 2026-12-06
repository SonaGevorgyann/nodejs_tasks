import ImportJob from "../jobs/import-job";
import audit from "../models/audit-state";
import { registerListeners } from "../utils/import-listeners";
import { AppError } from "../middlewares/error-handler";
import config from "../config";

const { paths } = config;

type Callback = (error: Error | null, result?: string) => void;

let running = false;

export function runImport(callback: Callback): void {
    if (running) {
        callback(new AppError(409, "Import already running"));
        return;
    }

    running = true;
    audit.reset();

    try {
        const job = new ImportJob(paths.importInputFile);

        registerListeners(job, (error, auditId) => {
            running = false;
            callback(error, auditId);
        });

        job.start();
    } catch (error) {
        running = false;
        callback(error as Error);
    }
}