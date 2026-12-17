import { runImport } from "../services/import-service";

export async function startImport(): Promise<string> {
    return runImport();
}
