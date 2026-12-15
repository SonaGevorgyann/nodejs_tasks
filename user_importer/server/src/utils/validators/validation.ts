import { AppError } from "../../middlewares/error-handler";

export interface UserRecord {
    externalId: number;
    name: string;
    picture?: string;
}

export type ValidationResult =
    | { valid: true; record: UserRecord }
    | { valid: false; reason: string };

export function validateRecord(record: unknown): ValidationResult {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
        return {
            valid: false,
            reason: "Record is not an object",
        };
    }

    const { externalId, name, picture } = record as Record<string, unknown>;

    if (typeof externalId !== "number" || !Number.isInteger(externalId) || externalId <= 0) {
        return {
            valid: false,
            reason: "externalId must be a positive integer",
        };
    }

    if (typeof name !== "string" || name.trim().length === 0) {
        return {
            valid: false,
            reason: "Name must contain more than whitespace",
        };
    }

    if (picture !== undefined && (typeof picture !== "string" || picture.trim().length === 0)) {
        return {
            valid: false,
            reason: "Picture must be a non-empty string",
        };
    }

    return {
        valid: true,
        record: {
            externalId,
            name: name.trim(),
            ...(picture !== undefined ? { picture: picture.trim() } : {}),
        },
    };
}

export function validateName(name: unknown): string {
    if (typeof name !== "string" || !name.trim()) {
        throw new AppError(400, "Name is required");
    }

    return name.trim();
}

export function validatePicture(picture: unknown): void {
    if (picture !== null && typeof picture !== "string") {
        throw new AppError(400, "Picture must be a string or null");
    }
}