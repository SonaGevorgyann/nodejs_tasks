import fs from "fs";
import path from "path";
import config from "../config";
const {paths} = config;

export function removeFile(
    picture: string,
    callback: () => void 
): void {
    if (picture.startsWith("http")) {
        callback();
    }
    else {
        const filePath = path.join(paths.uploadsDir, path.basename(picture));
        fs.unlink(filePath, () => {
            callback();
        });
    }
}
