import fs from "fs";

type Callback = (error: Error | null, result?: unknown) => void;

function parseJson(text: string, callback: Callback): void {
    let data: unknown;

    try {
        data = JSON.parse(text);
    } catch (error) {
        callback(error as Error);
        return;
    }

    callback(null, data);
}

function readJson(filePath: string, callback: Callback): void {
    fs.readFile(filePath, "utf8", (error, text) => {
        if (error) {
            callback(error);
        } else {
            parseJson(text, callback);
        }
    });
}

export default readJson;