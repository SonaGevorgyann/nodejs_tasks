import fs from "fs";

function writeJson(filePath: string, data: unknown, callback: (error: Error | null) => void): void {
    fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8", (error) => {
        if (error) {
            callback(error);
        }
        else {
            callback(null);
        }
    });
}

export default writeJson;