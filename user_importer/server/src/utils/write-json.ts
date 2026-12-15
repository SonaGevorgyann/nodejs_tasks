import fs from "fs/promises";

async function writeJson(filePath: string, data: unknown): Promise<void> {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

export default writeJson;