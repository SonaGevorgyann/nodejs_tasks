import fs from "fs/promises";
import path from "path";
import config from "../config";
const { paths } = config;
import { AppError } from "../middlewares/error-handler";

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp"];


export async function removeFile(picture: string): Promise<void> {
    if (picture.startsWith("http")) {
        return;
    }

    const filePath = path.join(paths.uploadsDir, path.basename(picture));

    try {
        await fs.unlink(filePath);
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
            throw error;
        }
    }
}

export async function safeRemoveFile(picture: string): Promise<void> {
    try {
        await removeFile(picture);
    } catch (error) {
        console.error("Could not delete file:", picture, (error as Error).message);
    }
}


export async function saveImage(file: Express.Multer.File | undefined): Promise<string> {
    if (!file) {
        throw new AppError(400, "Picture file is required");
    }

    if (!file.mimetype.startsWith("image/")) {
        throw new AppError(400, "Only image files are allowed");
    }

    const extension = path.extname(file.originalname).toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
        throw new AppError(400, "Unsupported image type");
    }

    const filename = Date.now() + extension;

    await fs.mkdir(paths.uploadsDir, { recursive: true });
    await fs.writeFile(path.join(paths.uploadsDir, filename), file.buffer);

    return `/uploads/${filename}`;
}