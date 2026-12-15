
import ImportJob from "../jobs/import-job";
import audit from "../models/audit-state";
import { registerListeners } from "../utils/import-listeners";
import { AppError } from "../middlewares/error-handler";
import config from "../config";

const { paths } = config;

let running = false;

export async function runImport(): Promise<string> {
    if (running) {
        throw new AppError(409, "Import already running");
    }

    running = true;
    audit.reset();

    try {
        const job = new ImportJob(paths.importInputFile);

        const result = registerListeners(job);

        job.start();

        return await result;
    } finally {
        running = false;
    }
}
