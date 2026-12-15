import fs from "fs/promises";

export async function parseJson(text: string): Promise<unknown> {
    return JSON.parse(text);
}

async function readJson(filePath: string): Promise<unknown> {
    const text = await fs.readFile(filePath, "utf8");

    return parseJson(text);
}

export default readJson;