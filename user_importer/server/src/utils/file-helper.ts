import fs from "fs";
import path from "path";
import config from "../config";
const { paths } = config;

export function removeFile(
    picture: string,
    callback: (error: NodeJS.ErrnoException | null) => void
): void {
    if (picture.startsWith("http")) {
        callback(null);
    } else {
        const filePath = path.join(paths.uploadsDir, path.basename(picture));

        fs.unlink(filePath, (error) => {
            if (error && error.code !== "ENOENT") {
                callback(error);
            } else {
                callback(null);
            }
        });
    }
}