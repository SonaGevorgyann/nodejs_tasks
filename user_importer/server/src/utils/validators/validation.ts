export interface UserRecord {
    id: number;
    name: string;
}

export type ValidationResult =
    | { valid: true }
    | { valid: false; reason: string };

export function validateRecord(record: unknown): ValidationResult {
    if (!record || typeof record !== "object") {
        return {
            valid: false,
            reason: "Record is not an object",
        };
    }

    if (
        !("id" in record) ||
        !Number.isInteger(record.id) ||
        (record.id as number) <= 0
    ) {
        return {
            valid: false,
            reason: "ID must be a positive integer",
        };
    }

    if (
        !("name" in record) ||
        typeof record.name !== "string" ||
        record.name.trim().length === 0
    ) {
        return {
            valid: false,
            reason: "Name must contain more than whitespace",
        };
    }

    return { valid: true };
}