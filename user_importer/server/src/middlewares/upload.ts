import multer, { FileFilterCallback } from "multer";
import fs from "fs";
import path from "path";
import { Request } from "express";
import config from "../config";
import { AppError } from "./error-handler";

const { paths } = config;

fs.mkdirSync(paths.uploadsDir, { recursive: true });

const fileStorage = multer.diskStorage({
    destination: (
        req: Request,
        file: Express.Multer.File,
        callback: (error: Error | null, destination: string) => void
    ) => {
        callback(null, paths.uploadsDir);
    },

    filename: (
        req: Request,
        file: Express.Multer.File,
        callback: (error: Error | null, filename: string) => void
    ) => {
        const extension = path.extname(file.originalname);
        const filename = Date.now() + extension;

        callback(null, filename);
    }
});

function fileFilter(
    req: Request,
    file: Express.Multer.File,
    callback: FileFilterCallback
): void {
    if (file.mimetype.startsWith("image/")) {
        callback(null, true);
    } else {
        callback(new AppError(400, "Only image files are allowed"));
    }
}

const upload = multer({
    storage: fileStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024
    }
});

export default upload;